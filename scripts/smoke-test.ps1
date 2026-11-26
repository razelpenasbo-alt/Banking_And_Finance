$ErrorActionPreference = 'Stop'
$base = 'http://localhost:3000/api/v1'
$password = $env:TEST_PASSWORD
if ([string]::IsNullOrWhiteSpace($password)) { $password = 'FinanceDemo123!' }
$results = @()

function Add-Result {
  param([string]$Module, [string]$Test, [bool]$Passed, [string]$Detail)
  $script:results += [pscustomobject]@{
    Module = $Module
    Test = $Test
    Result = if ($Passed) { 'PASS' } else { 'FAIL' }
    Detail = $Detail
  }
}

function Invoke-Api {
  param(
    [string]$Method,
    [string]$Uri,
    [hashtable]$Headers,
    [object]$Body
  )
  $params = @{
    Uri = $Uri
    Method = $Method
    UseBasicParsing = $true
    ErrorAction = 'Stop'
  }
  if ($Headers) { $params.Headers = $Headers }
  if ($null -ne $Body) {
    $params.ContentType = 'application/json'
    $params.Body = ($Body | ConvertTo-Json -Depth 8)
  }
  try {
    $response = Invoke-WebRequest @params
    $data = $null
    if ($response.Content) {
      try { $data = $response.Content | ConvertFrom-Json } catch { $data = $response.Content }
    }
    return [pscustomobject]@{ Status = [int]$response.StatusCode; Data = $data; Error = $null }
  } catch {
    $status = 0
    if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode.value__ }
    return [pscustomobject]@{ Status = $status; Data = $null; Error = $_.Exception.Message }
  }
}

function Invoke-NoContent {
  param([string]$Method, [string]$Uri, [hashtable]$Headers)
  $args = @('-s', '-o', 'NUL', '-w', '%{http_code}', '-X', $Method)
  if ($Headers -and $Headers.Authorization) { $args += @('-H', "Authorization: $($Headers.Authorization)") }
  return [int](& curl.exe @args $Uri)
}

$health = Invoke-Api 'GET' "$base/health" $null $null
Add-Result 'Health' 'GET /health' ($health.Status -eq 200 -and $health.Data.status -eq 'ok') "HTTP $($health.Status)"

$customerLogin = Invoke-Api 'POST' "$base/auth/login" $null @{ username = 'demo.customer'; password = $password }
$adminLogin = Invoke-Api 'POST' "$base/auth/login" $null @{ username = 'demo.admin'; password = $password }
$staffLogin = Invoke-Api 'POST' "$base/auth/login" $null @{ username = 'demo.staff'; password = $password }
Add-Result 'Authentication' 'Customer login/JWT' ($customerLogin.Status -eq 200 -and $customerLogin.Data.accessToken) "HTTP $($customerLogin.Status)"
Add-Result 'Authentication' 'Admin login/JWT' ($adminLogin.Status -eq 200 -and $adminLogin.Data.accessToken) "HTTP $($adminLogin.Status)"
Add-Result 'Authentication' 'Staff login/JWT' ($staffLogin.Status -eq 200 -and $staffLogin.Data.accessToken) "HTTP $($staffLogin.Status)"

$customerHeaders = @{ Authorization = "Bearer $($customerLogin.Data.accessToken)" }
$adminHeaders = @{ Authorization = "Bearer $($adminLogin.Data.accessToken)" }
$staffHeaders = @{ Authorization = "Bearer $($staffLogin.Data.accessToken)" }
$me = Invoke-Api 'GET' "$base/auth/me" $customerHeaders $null
Add-Result 'Authentication' 'GET /auth/me' ($me.Status -eq 200 -and $me.Data.username -eq 'demo.customer') "HTTP $($me.Status)"
$refresh = Invoke-Api 'POST' "$base/auth/refresh" $null @{ refreshToken = $customerLogin.Data.refreshToken }
Add-Result 'Authentication' 'POST /auth/refresh' ($refresh.Status -eq 200 -and $refresh.Data.accessToken) "HTTP $($refresh.Status)"
$logoutCode = Invoke-NoContent 'POST' "$base/auth/logout" $customerHeaders
Add-Result 'Authentication' 'POST /auth/logout' ($logoutCode -eq 204) "HTTP $logoutCode"
$unauthenticated = Invoke-Api 'GET' "$base/auth/me" $null $null
Add-Result 'Authentication' 'Protected route without token' ($unauthenticated.Status -eq 401) "HTTP $($unauthenticated.Status)"

$stamp = Get-Date -Format 'yyyyMMddHHmmss'
$customerBody = @{
  firstName = 'Module'
  lastName = 'Test'
  email = "module.$stamp@example.com"
  phoneNumber = '+639170001111'
  address = 'Module Test Address'
}
$createdCustomer = Invoke-Api 'POST' "$base/customers" $null $customerBody
Add-Result 'Customers' 'POST /customers' ($createdCustomer.Status -eq 201 -and $createdCustomer.Data.customerId) "HTTP $($createdCustomer.Status)"
$testCustomerId = $createdCustomer.Data.customerId
$readCustomer = Invoke-Api 'GET' "$base/customers/$testCustomerId" $adminHeaders $null
$updateCustomer = Invoke-Api 'PATCH' "$base/customers/$testCustomerId" $adminHeaders @{ address = 'Updated Module Address' }
Add-Result 'Customers' 'GET /customers/{id}' ($readCustomer.Status -eq 200 -and $readCustomer.Data.customerId -eq $testCustomerId) "HTTP $($readCustomer.Status)"
Add-Result 'Customers' 'PATCH /customers/{id}' ($updateCustomer.Status -eq 200 -and $updateCustomer.Data.address -eq 'Updated Module Address') "HTTP $($updateCustomer.Status)"
$deleteCustomerCode = Invoke-NoContent 'DELETE' "$base/customers/$testCustomerId" $adminHeaders
Add-Result 'Customers' 'DELETE /customers/{id}' ($deleteCustomerCode -eq 204) "HTTP $deleteCustomerCode"

$accountNumber = "9$stamp"
$createdAccount = Invoke-Api 'POST' "$base/accounts" $adminHeaders @{ customerId = 1; accountNumber = $accountNumber; accountType = 'Savings' }
Add-Result 'Accounts' 'POST /accounts' ($createdAccount.Status -eq 201 -and $createdAccount.Data.accountId) "HTTP $($createdAccount.Status)"
$testAccountId = $createdAccount.Data.accountId
$readAccount = Invoke-Api 'GET' "$base/accounts/$testAccountId" $customerHeaders $null
$suspendedAccount = Invoke-Api 'PATCH' "$base/accounts/$testAccountId" $adminHeaders @{ accountStatus = 'Suspended' }
$activeAccount = Invoke-Api 'PATCH' "$base/accounts/$testAccountId" $adminHeaders @{ accountStatus = 'Active' }
Add-Result 'Accounts' 'GET /accounts/{id}' ($readAccount.Status -eq 200 -and $readAccount.Data.accountId -eq $testAccountId) "HTTP $($readAccount.Status)"
Add-Result 'Accounts' 'PATCH /accounts/{id}' ($suspendedAccount.Status -eq 200 -and $activeAccount.Status -eq 200) "Suspend/activate: $($suspendedAccount.Status)/$($activeAccount.Status)"

$deposit = Invoke-Api 'POST' "$base/transactions" $customerHeaders @{ accountId = $testAccountId; transactionType = 'Deposit'; amount = 10.00; description = 'Module smoke test deposit' }
$withdrawal = Invoke-Api 'POST' "$base/transactions" $customerHeaders @{ accountId = $testAccountId; transactionType = 'Withdrawal'; amount = 10.00; description = 'Module smoke test withdrawal' }
$readTransaction = Invoke-Api 'GET' "$base/transactions/$($deposit.Data.transactionId)" $customerHeaders $null
$listTransactions = Invoke-Api 'GET' "$base/transactions?page=1&pageSize=20" $customerHeaders $null
Add-Result 'Transactions' 'POST deposit/withdrawal' ($deposit.Status -eq 201 -and $withdrawal.Status -eq 201) "HTTP $($deposit.Status)/$($withdrawal.Status)"
Add-Result 'Transactions' 'GET /transactions/{id}' ($readTransaction.Status -eq 200) "HTTP $($readTransaction.Status)"
Add-Result 'Transactions' 'GET /transactions' ($listTransactions.Status -eq 200) "HTTP $($listTransactions.Status)"

$notifications = Invoke-Api 'GET' "$base/notifications" $customerHeaders $null
Add-Result 'Notifications' 'GET /notifications' ($notifications.Status -eq 200) "HTTP $($notifications.Status), items: $(@($notifications.Data).Count)"

$staffEmail = "module.staff.$stamp@finance.example.com"
$createdStaff = Invoke-Api 'POST' "$base/staff" $adminHeaders @{ firstName = 'Module'; lastName = 'Staff'; email = $staffEmail; position = 'Test Officer'; hireDate = '2026-11-26' }
$testStaffId = $createdStaff.Data.staffId
$readStaff = Invoke-Api 'GET' "$base/staff/$testStaffId" $adminHeaders $null
$updateStaff = Invoke-Api 'PATCH' "$base/staff/$testStaffId" $adminHeaders @{ position = 'Updated Test Officer' }
Add-Result 'Staff' 'POST/GET/PATCH staff' ($createdStaff.Status -eq 201 -and $readStaff.Status -eq 200 -and $updateStaff.Status -eq 200) "HTTP $($createdStaff.Status)/$($readStaff.Status)/$($updateStaff.Status)"
$deleteStaffCode = Invoke-NoContent 'DELETE' "$base/staff/$testStaffId" $adminHeaders
Add-Result 'Staff' 'DELETE /staff/{id}' ($deleteStaffCode -eq 204) "HTTP $deleteStaffCode"
$staffForbidden = Invoke-Api 'GET' "$base/staff" $customerHeaders $null
Add-Result 'Staff' 'Customer denied staff route' ($staffForbidden.Status -eq 403) "HTTP $($staffForbidden.Status)"

$deleteAccountCode = Invoke-NoContent 'DELETE' "$base/accounts/$testAccountId" $adminHeaders
Add-Result 'Accounts' 'DELETE /accounts/{id}' ($deleteAccountCode -eq 204) "HTTP $deleteAccountCode"

$results | Format-Table -AutoSize
Write-Output ""
$passed = @($results | Where-Object Result -eq 'PASS').Count
$failed = @($results | Where-Object Result -eq 'FAIL').Count
Write-Output "TOTAL: $($results.Count) tests | PASS: $passed | FAIL: $failed"
if ($failed -gt 0) { exit 1 }
