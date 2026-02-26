# ====== CONFIGURATION ======

$key = $env:AZURE_OCR_KEY
$endpoint = "https://ocrvision90.cognitiveservices.azure.com/"

if (-not $key) {
    Write-Error "AZURE_OCR_KEY environment variable not set."
    exit
}

if (-not $endpoint) {
    Write-Error "Azure endpoint not set."
    exit
}

$endpoint = $endpoint.TrimEnd("/")

# ====== IMAGE SELECTION ======

$img_file = "advert.jpg"

if ($args.Count -gt 0 -and $args[0] -in @("advert.jpg", "letter.jpg", "note.jpg")) {
    $img_file = $args[0]
}

$img = "https://raw.githubusercontent.com/MicrosoftLearning/AI-900-AIFundamentals/main/data/vision/$img_file"

# ====== HEADERS ======

$headers = @{
    "Ocp-Apim-Subscription-Key" = $key
    "Content-Type" = "application/json"
}

# Proper JSON body (IMPORTANT FIX)
$bodyObject = @{
    url = $img
}

$body = $bodyObject | ConvertTo-Json

Write-Host "Analyzing Image..."

# ====== SUBMIT REQUEST ======

try {
    $response = Invoke-WebRequest -UseBasicParsing -Method Post `
        -Uri "$endpoint/vision/v3.2/read/analyze?language=en" `
        -Headers $headers `
        -Body $body `
        -ErrorAction Stop
}
catch {
    Write-Error "Failed to submit OCR request. Check key and endpoint."
    exit
}

$resultUrl = $response.Headers["Operation-Location"]

if (-not $resultUrl) {
    Write-Error "Operation-Location header not returned."
    exit
}

Write-Host "Getting results..."

# ====== POLLING WITH TIMEOUT ======

$maxAttempts = 15
$attempt = 0

do {
    Start-Sleep -Seconds 1

    try {
        $result = Invoke-RestMethod -Method Get `
            -Uri $resultUrl `
            -Headers @{ "Ocp-Apim-Subscription-Key" = $key } `
            -ErrorAction Stop
    }
    catch {
        Write-Error "Error fetching OCR results."
        exit
    }

    $status = $result.status
    $attempt++

    if ($status -eq "failed") {
        Write-Error "OCR processing failed."
        exit
    }

    if ($attempt -ge $maxAttempts) {
        Write-Error "Timed out waiting for OCR result."
        exit
    }

} while ($status -ne "succeeded")

Write-Host "`nOCR Completed Successfully.`n"

# ====== PRINT RESULTS ======

foreach ($page in $result.analyzeResult.readResults) {
    foreach ($line in $page.lines) {
        Write-Host "Text: $($line.text)"
        Write-Host "Bounding Box: $($line.boundingBox)"
        Write-Host "-----------------------------------"
    }
}