<#
.SYNOPSIS
Run a live 12-qubit (60-acre) RICE Agri-QUBO QAOA SamplerV2 job locally against IBM Quantum Heron r2 (ibm_kingston / ibm_fez)
using temporary in-memory credentials (NEVER saved to .env, git, or Vercel).

.EXAMPLE
.\scripts\run-ibm-heron-qubo.ps1 -ApiKey "<YOUR_IBM_KEY>" -Crn "<YOUR_INSTANCE_CRN>" -Backend "ibm_kingston" -Shots 2048
#>
param(
  [Parameter(Mandatory = $true)][string]$ApiKey,
  [Parameter(Mandatory = $true)][string]$Crn,
  [ValidateSet('ibm_kingston', 'ibm_fez')][string]$Backend = 'ibm_kingston',
  [int]$Shots = 2048
)

$ErrorActionPreference = 'Stop'
$iam = Invoke-RestMethod -Uri 'https://iam.cloud.ibm.com/identity/token' `
  -Method Post -ContentType 'application/x-www-form-urlencoded' `
  -Body "grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=$ApiKey"

$headers = @{
  'Authorization'   = "Bearer $($iam.access_token)"
  'Service-CRN'     = $Crn
  'IBM-API-Version' = '2025-05-01'
  'Content-Type'    = 'application/json'
  'Accept'          = 'application/json'
}

function Add-Rzz([System.Collections.Generic.List[string]]$lines, [int]$q0, [int]$q1, [double]$theta) {
  $lines.Add("rz(1.5707963) `$$q1;")
  $lines.Add("sx `$$q1;")
  $lines.Add("rz(1.5707963) `$$q1;")
  $lines.Add("cz `$$q0, `$$q1;")
  $lines.Add(("rx({0:F6}) `${1};" -f $theta, $q1))
  $lines.Add("cz `$$q0, `$$q1;")
  $lines.Add("rz(1.5707963) `$$q1;")
  $lines.Add("sx `$$q1;")
  $lines.Add("rz(1.5707963) `$$q1;")
}

$qasmLines = New-Object System.Collections.Generic.List[string]
$qasmLines.Add('OPENQASM 3.0;')
$qasmLines.Add('include "stdgates.inc";')
$qasmLines.Add('bit[12] c;')
for ($i = 0; $i -lt 12; $i++) {
  $qasmLines.Add("rz(1.5707963) `$$i;")
  $qasmLines.Add("sx `$$i;")
  $qasmLines.Add("rz(1.5707963) `$$i;")
}

$h = @(-0.32, 0.28, -0.45, 0.18, -0.25, 0.42, -0.38, 0.22, -0.41, 0.31, -0.29, 0.35)
$J = @(0.75, 0.82, 0.68, 0.79, 0.72, 0.85, 0.74, 0.77, 0.70, 0.81, 0.76)
$layers = @(@(1.1239, 1.5750), @(-1.1254, 0.7818))

foreach ($lb in $layers) {
  $g = $lb[0]; $b = $lb[1]
  for ($i = 0; $i -lt 12; $i++) { $qasmLines.Add(("rz({0:F6}) `${1};" -f (2.0 * $g * $h[$i]), $i)) }
  for ($i = 0; $i -lt 12; $i += 2) { Add-Rzz $qasmLines $i ($i + 1) (2.0 * $g * $J[$i]) }
  for ($i = 1; $i -lt 11; $i += 2) { Add-Rzz $qasmLines $i ($i + 1) (2.0 * $g * $J[$i]) }
  for ($i = 0; $i -lt 12; $i++) { $qasmLines.Add(("rx({0:F6}) `${1};" -f (2.0 * $b), $i)) }
}
for ($i = 0; $i -lt 12; $i++) { $qasmLines.Add("c[$i] = measure `$$i;") }
$isaQasm = $qasmLines -join "`n"

$payload = @{
  program_id = 'sampler'
  backend    = $Backend
  params     = @{
    pubs    = @( ,@( , $isaQasm ) )
    options = @{
      default_shots        = $Shots
      dynamical_decoupling = @{ enable = $true; sequence_type = 'XpXm' }
    }
    version = 2
  }
} | ConvertTo-Json -Depth 6

$job = Invoke-RestMethod -Uri 'https://quantum.cloud.ibm.com/api/v1/jobs' -Method Post -Headers $headers -Body $payload
Write-Host "Submitted to $Backend | Job ID: $($job.id)"

while ($true) {
  Start-Sleep -Seconds 4
  $st = Invoke-RestMethod -Uri "https://quantum.cloud.ibm.com/api/v1/jobs/$($job.id)" -Headers $headers
  Write-Host "Status: $($st.status)"
  if ($st.status -in @('Completed', 'Failed', 'Cancelled')) { break }
}

if ($st.status -eq 'Completed') {
  $res = Invoke-RestMethod -Uri "https://quantum.cloud.ibm.com/api/v1/jobs/$($job.id)/results" -Headers $headers
  $samples = $res.results[0].data.c.samples
  $groundHits = ($samples | Where-Object {
    $v = [Convert]::ToInt32($_, 16)
    $bits = -join (0..11 | ForEach-Object { if (($v -band (1 -shl $_)) -ne 0) { '1' } else { '0' } })
    $bits -eq '010101010101'
  }).Count
  Write-Host ("Done! Shots={0} | Exact Ground |010101010101> hits={1} ({2:N2}%)" -f $samples.Count, $groundHits, ($groundHits * 100.0 / $samples.Count))
}
