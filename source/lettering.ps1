Add-Type -AssemblyName System.Drawing
function Write-Board($name,$message,$bg,$fg,$width=1600,$height=330){
 $im=[Drawing.Bitmap]::new($width,$height)
 $g=[Drawing.Graphics]::FromImage($im)
 $g.TextRenderingHint="AntiAliasGridFit"
 $g.Clear([Drawing.ColorTranslator]::FromHtml("#$bg"))
 $brush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml("#$fg"))
 $lines=$message.Split('|')
 $row=$height/$lines.Count
 $y=0
 foreach($line in $lines){
 $face=if($line -match '[\u0900-\u097f]'){"Nirmala UI"}else{"Arial"}
 $font=[Drawing.Font]::new($face,100,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
 $s=$g.MeasureString($line,$font)
 $g.ResetTransform()
 $g.TranslateTransform($width*.023,($y-$row*.035))
 $g.ScaleTransform(($width*.954/$s.Width),($row*1.01/$s.Height))
 $g.DrawString($line,$font,$brush,0,0)
 $y+=$row
 $font.Dispose()
 }
 $im.Save((Join-Path $PSScriptRoot "signs/$name.png"))
 $brush.Dispose()
 $g.Dispose()
 $im.Dispose()
}
Write-Board utc 'उत्तराखण्ड परिवहन निगम|बस स्टेशन  •  नैनीताल' '08763f' 'ffffee' 1700 470
Write-Board bank 'बैंक ऑफ बड़ौदा|Bank of Baroda' 'ea4818' 'ffffe9' 1152 440
Write-Board atm 'ATM|24 Hours' 'e94313' 'fffbea' 512 420
Write-Board logo 'U T C|नैनीताल' 'f1eee0' '096559' 512 480
Write-Board name 'तल्लीताल   •   TALLITAL    /    NAINITAL' '113c32' 'fdeccd' 1800 156
Write-Board school 'BISHOP   SHAW   INTER   COLLEGE' 'c3b59a' '78372d' 1800 138
Write-Board route 'हल्द्वानी  •  नैनीताल' 'f6ecca' 'a41612' 1000 160
Write-Board route2 'नैनीताल   •   दिल्ली' '172622' 'ffb142' 1000 160
Write-Board route3 'भवाली   •   नैनीताल' 'f6ecca' '0b4c39' 1000 160
Write-Board livery 'उत्तराखण्ड परिवहन निगम' 'e9ebdf' '103670' 1500 156
Write-Board board 'उत्तराखण्ड      परिवहन' 'f5f2d9' '225837' 1440 140
Write-Board tea 'कुमाऊँ चाय भण्डार|KUMAON   TEA   HOUSE' '9c2311' 'ffeeb2' 1400 362
Write-Board hotel 'HOTEL  HIMALAYA' '0b3331' 'f4e5b8' 1440 170
Write-Board tel 'airtel   4G' 'd91214' 'ffffff' 980 218
Write-Board info 'पूछताछ  /  ENQUIRY' '19456b' 'fdf7e6' 1060 181
Write-Board tours 'LAKE  VIEW   •   TOURS & TRAVELS' '233861' 'ffffff' 1600 163
Write-Board taxi 'TAXI' 'f3ad22' '191a16' 400 180
Write-Board plate1 'UK 07 PA  3158' 'f3a712' '141314' 512 118
Write-Board plate2 'UK 07 PA  3207' 'f3a712' '141314' 512 118
Write-Board plate3 'UK 04 PA  7241' 'f3a712' '141314' 512 118
Write-Board depot 'हल्द्वानी    डिपो' 'f5efe3' 'b92b1a' 1080 132
Write-Board mills 'नैनीताल  स्वीट्स' '183e44' 'f6c289' 1360 236
Write-Board tata 'T A T A' 'eee9dc' '1c1e22' 500 112
