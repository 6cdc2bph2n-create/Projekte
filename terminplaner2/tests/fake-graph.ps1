# Nachgebautes Microsoft Graph für tests/browser.e2e.js
function global:Connect-MgGraph { param($Scopes, $ClientId, $TenantId, [switch]$NoWelcome) }
$global:N = 0
function global:Invoke-MgGraphRequest {
    param($Method, $Uri, $Headers, $Body, $ContentType)
    if ($Uri -match '/me\?') { return @{ displayName = 'Ich'; mail = 'ich@firma.de' } }
    if ($Uri -match 'getSchedule') {
        $b = $Body | ConvertFrom-Json
        $von = [datetime]$b.startTime.dateTime
        # Anna ist an jedem Montag-Vormittag des Fensters belegt, ich jeden Mittwoch 13-14
        $werte = foreach ($s in $b.schedules) {
            $items = @()
            for ($d = $von.Date; $d -lt [datetime]$b.endTime.dateTime; $d = $d.AddDays(1)) {
                if ($s -eq 'anna.mueller@firma.de' -and $d.DayOfWeek -eq 'Monday') { $items += @{ status = 'busy'; start = @{ dateTime = $d.AddHours(8).ToString('s') + '.0000000' }; end = @{ dateTime = $d.AddHours(13).ToString('s') + '.0000000' } } }
                if ($s -eq 'ich@firma.de' -and $d.DayOfWeek -eq 'Wednesday') { $items += @{ status = 'busy'; start = @{ dateTime = $d.AddHours(13).ToString('s') }; end = @{ dateTime = $d.AddHours(14).ToString('s') } } }
            }
            if ($s -like '*partner-extern*') { @{ scheduleId = $s; error = @{ message = 'extern' } } } else { @{ scheduleId = $s; scheduleItems = $items } }
        }
        return @{ value = @($werte) }
    }
    if ($Uri -match '/me/events') { $global:N++; return @{ id = "EV$($global:N)" } }
    throw "unerwartet $Uri"
}
