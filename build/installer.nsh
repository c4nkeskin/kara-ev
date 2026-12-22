; Kara Ev - kurulum lisans anahtari sayfasi ve cevrimici aktivasyon.
; Anahtar, Cloudflare uzerindeki aktivasyon servisinde dogrulanir ve ilk
; kullanildigi bilgisayarin makine kimligine (MachineGuid) kilitlenir.
; Boylece her anahtar yalnizca 1 bilgisayarda kullanilabilir.
; Kurulumun ilk sayfasinda gecerli bir anahtar girilmeden devam edilemez.
; Sessiz kurulumda (/S) /KEY=KARA-XXXX-XXXX-XXXX parametresi zorunludur.

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"
!include "FileFunc.nsh"
!include "WinMessages.nsh"

!ifndef BUILD_UNINSTALLER

!define KARA_EV_ACTIVATE_URL "https://kara-ev-license.shetools.workers.dev/activate"

Var KaraEvKeyEdit
Var KaraEvKeyStatus
Var KaraEvKeyValue
Var KaraEvHwid
Var KaraEvResult

; $0 icindeki anahtari buyuk harfe cevirir, bosluk ve tireleri siler; sonuc $0.
Function __KaraEvNormalizeKey
  StrCpy $1 ""
  StrLen $2 $0
  StrCpy $3 0
__karaev_norm_loop:
  IntCmp $3 $2 __karaev_norm_done
  StrCpy $4 $0 1 $3
  StrCmp $4 "-" __karaev_norm_skip
  StrCmp $4 " " __karaev_norm_skip
  StrCmp $4 "$\r" __karaev_norm_skip
  StrCmp $4 "$\n" __karaev_norm_skip
  StrCpy $1 "$1$4"
__karaev_norm_skip:
  IntOp $3 $3 + 1
  Goto __karaev_norm_loop
__karaev_norm_done:
  StrCpy $0 ""
  StrCpy $0 $1
  System::Call "User32::CharUpper(t r0 r1)i"
  StrCpy $0 $1
FunctionEnd

; $R7 icindeki 16 karakterlik normal anahtari KARA-XXXX-XXXX-XXXX biciminde
; $KaraEvKeyValue icine yazar.
Function __KaraEvFormatKey
  StrCpy $0 $R7 4
  StrCpy $1 $R7 4 4
  StrCpy $2 $R7 4 8
  StrCpy $3 $R7 4 12
  StrCpy $KaraEvKeyValue "$0-$1-$2-$3"
FunctionEnd

; Bu bilgisayarin kalici kimligini $KaraEvHwid icine yazar.
Function __KaraEvReadHwid
  ReadRegStr $KaraEvHwid HKLM "SOFTWARE\Microsoft\Cryptography" "MachineGuid"
  ${If} $KaraEvHwid == ""
    ReadRegStr $KaraEvHwid HKLM "SOFTWARE\Microsoft\Windows NT\CurrentVersion" "ProductId"
  ${EndIf}
  ${If} $KaraEvHwid == ""
    ReadEnvStr $KaraEvHwid "COMPUTERNAME"
  ${EndIf}
  ${If} $KaraEvHwid == ""
    StrCpy $KaraEvHwid "UNKNOWN-PC"
  ${EndIf}
FunctionEnd

; Giris: $R9 = aday anahtar.
; Cikis: $KaraEvResult = "OK" | "USED" | "INVALID" | "FORMAT" | "NET"
;        (OK oldugunda $R7 = sunucuya gonderilen normal anahtar, orn. KARAXXXX...)
Function __KaraEvActivate
  StrCpy $KaraEvResult "FORMAT"
  StrCpy $0 $R9
  Call __KaraEvNormalizeKey
  StrCpy $R7 $0
  StrLen $R6 $R7
  ${If} $R6 != 16
    Return
  ${EndIf}
  StrCpy $5 $R7 4
  ${If} $5 != "KARA"
    Return
  ${EndIf}

  ; Kalan 12 karakter sadece harf/rakam olmali (tire ve bosluklar zaten silindi).
  StrCpy $3 4
__karaev_chars_loop:
  IntCmp $3 $R6 __karaev_chars_ok
  StrCpy $4 $R7 1 $3
  StrCmp $4 "0" 0 +3
    StrCpy $KaraEvResult "INVALID"
    Return
  StrCmp $4 "1" 0 +3
    StrCpy $KaraEvResult "INVALID"
    Return
  StrCmp $4 "I" 0 +3
    StrCpy $KaraEvResult "INVALID"
    Return
  StrCmp $4 "O" 0 +3
    StrCpy $KaraEvResult "INVALID"
    Return
  IntOp $3 $3 + 1
  Goto __karaev_chars_loop
__karaev_chars_ok:

  Call __KaraEvReadHwid

  ClearErrors
  FileOpen $0 "$TEMP\karaev-act-req.json" w
  ${If} ${Errors}
    StrCpy $KaraEvResult "NET"
    Return
  ${EndIf}
  FileWrite $0 '{"key":"'
  FileWrite $0 $R7
  FileWrite $0 '","hwid":"'
  FileWrite $0 $KaraEvHwid
  FileWrite $0 '"}'
  FileClose $0

  Delete "$TEMP\karaev-act-res.txt"
  IfFileExists "$SYSDIR\curl.exe" __karaev_have_curl
    StrCpy $KaraEvResult "NET"
    Delete "$TEMP\karaev-act-req.json"
    Return
__karaev_have_curl:
  nsExec::ExecToStack '"$SYSDIR\curl.exe" -s -m 25 -X POST -H "Content-Type: application/json" --data-binary "@$TEMP\karaev-act-req.json" -o "$TEMP\karaev-act-res.txt" "${KARA_EV_ACTIVATE_URL}"'
  Pop $0
  Pop $1
  Delete "$TEMP\karaev-act-req.json"
  ${If} $0 != 0
    StrCpy $KaraEvResult "NET"
    Delete "$TEMP\karaev-act-res.txt"
    Return
  ${EndIf}

  ClearErrors
  FileOpen $0 "$TEMP\karaev-act-res.txt" r
  ${If} ${Errors}
    StrCpy $KaraEvResult "NET"
    Return
  ${EndIf}
  FileRead $0 $1
  FileClose $0
  Delete "$TEMP\karaev-act-res.txt"

  ; Sondaki satir sonu karakterlerini temizle.
__karaev_trim_loop:
  StrLen $2 $1
  IntCmp $2 0 __karaev_trim_done
  StrCpy $3 $1 1 -1
  ${If} $3 == "$\r"
  ${OrIf} $3 == "$\n"
  ${OrIf} $3 == " "
    IntOp $2 $2 - 1
    StrCpy $1 $1 $2
    Goto __karaev_trim_loop
  ${EndIf}
__karaev_trim_done:

  StrCpy $KaraEvResult "NET"
  ${If} $1 == "OK"
    StrCpy $KaraEvResult "OK"
  ${ElseIf} $1 == "USED"
    StrCpy $KaraEvResult "USED"
  ${ElseIf} $1 == "INVALID"
    StrCpy $KaraEvResult "INVALID"
  ${EndIf}
FunctionEnd

; $KaraEvResult degerine gore kullaniciya gosterilecek mesaji $0 icine yazar.
Function __KaraEvResultMessage
  ${If} $KaraEvResult == "USED"
    StrCpy $0 "Bu lisans anahtari baska bir bilgisayarda kullanilmis. Her anahtar yalnizca 1 bilgisayarda gecerlidir."
  ${ElseIf} $KaraEvResult == "NET"
    StrCpy $0 "Lisans sunucusuna baglanilamadi. Internet baglantini kontrol edip tekrar dene."
  ${Else}
    StrCpy $0 "Gecersiz lisans anahtari. Anahtarini kontrol edip tekrar dene."
  ${EndIf}
FunctionEnd

; Otomatik guncellemede (--updated) lisans sayfasi atlanir; anahtar zaten
; bu bilgisayarda kayitlidir ve sessiz guncelleme kurulumu dogrudan ilerler.
Function KaraEvKeyPagePre
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "--updated" $1
  ${IfNot} ${Errors}
    Abort
  ${EndIf}
FunctionEnd

!macro customWelcomePage
  !define MUI_PAGE_CUSTOMFUNCTION_PRE KaraEvKeyPagePre
  Page custom KaraEvKeyPageCreate KaraEvKeyPageLeave
  !undef MUI_PAGE_CUSTOMFUNCTION_PRE
!macroend

Function KaraEvKeyPageCreate
  !insertmacro MUI_HEADER_TEXT "Lisans Anahtari" "Kara Ev'i kurmak icin lisans anahtarini gir"
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0u 2u 300u 34u "Bu kurulumu tamamlamak icin gecerli bir lisans anahtari gerekir. Her anahtar yalnizca 1 bilgisayarda kullanilabilir.$\r$\nAnahtarin yoksa kuruluma devam edilemez."
  Pop $0

  ${NSD_CreateLabel} 0u 42u 300u 10u "Lisans anahtari:"
  Pop $0

  ${NSD_CreateText} 0u 54u 300u 14u "$KaraEvKeyValue"
  Pop $KaraEvKeyEdit
  ${NSD_SetTextLimit} $KaraEvKeyEdit 40

  ${NSD_CreateLabel} 0u 74u 300u 34u ""
  Pop $KaraEvKeyStatus

  ${NSD_SetFocus} $KaraEvKeyEdit
  nsDialogs::Show
FunctionEnd

Function KaraEvKeyPageLeave
  ${NSD_GetText} $KaraEvKeyEdit $KaraEvKeyValue
  ${If} $KaraEvKeyValue == ""
    ${NSD_SetText} $KaraEvKeyStatus "Lutfen lisans anahtarini gir."
    ${NSD_SetFocus} $KaraEvKeyEdit
    Abort
  ${EndIf}
  StrCpy $R9 $KaraEvKeyValue
  Call __KaraEvActivate
  ${If} $KaraEvResult != "OK"
    Call __KaraEvResultMessage
    ${NSD_SetText} $KaraEvKeyStatus "$0"
    ${NSD_SetFocus} $KaraEvKeyEdit
    Abort
  ${EndIf}
  ; Anahtari duzgun bicimde sakla (KARA-XXXX-XXXX-XXXX).
  Call __KaraEvFormatKey
FunctionEnd

!macro customInit
  ${GetParameters} $R0
  ${GetOptions} $R0 "/KEY=" $R1
  ${If} ${Errors}
    StrCpy $R1 ""
    StrCpy $R3 "0"
  ${Else}
    StrCpy $R3 "1"
  ${EndIf}

  ; Bu bilgisayarda daha once etkinlestirilmis anahtar var mi?
  ReadRegStr $R2 HKCU "Software\KaraEv" "LicenseKey"

  ${If} ${Silent}
    ${If} $R3 == "1"
      StrCpy $R9 $R1
      Call __KaraEvActivate
      ${If} $KaraEvResult != "OK"
        ${If} $KaraEvResult == "USED"
          DetailPrint "Kara Ev: Bu lisans anahtari baska bir bilgisayarda kullanilmis."
        ${ElseIf} $KaraEvResult == "NET"
          DetailPrint "Kara Ev: Lisans sunucusuna baglanilamadi (internet gerekli)."
        ${Else}
          DetailPrint "Kara Ev: Gecersiz lisans anahtari."
        ${EndIf}
        SetErrorLevel 2
        Quit
      ${EndIf}
      Call __KaraEvFormatKey
    ${Else}
      ; /KEY= verilmedi: otomatik guncelleme veya bu PC'de yeniden kurulum.
      ${If} $R2 == ""
        DetailPrint "Kara Ev: Gecerli bir lisans anahtari gerekli (/KEY=KARA-XXXX-XXXX-XXXX)."
        SetErrorLevel 2
        Quit
      ${EndIf}
      DetailPrint "Kara Ev: Kayitli lisans anahtari kullaniliyor."
      StrCpy $KaraEvKeyValue "$R2"
    ${EndIf}
  ${Else}
    ${If} $R3 == "1"
      StrCpy $KaraEvKeyValue "$R1"
    ${Else}
      ; Arayuzde kayitli anahtar varsa on-doldur.
      StrCpy $KaraEvKeyValue "$R2"
    ${EndIf}
  ${EndIf}
!macroend

; Ilk kurulumda etkinlestirilen anahtar bu bilgisayarda saklanir; boylece
; otomatik guncelleme ve sessiz yeniden kurulum anahtar sormadan ilerleyebilir.
!macro customInstall
  WriteRegStr HKCU "Software\KaraEv" "LicenseKey" "$KaraEvKeyValue"
!macroend

!endif
