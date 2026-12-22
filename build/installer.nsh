; Kara Ev - kurulum lisans anahtari sayfasi ve dogrulamasi.
; Anahtar listesi proje kokundeki license-keys.txt dosyasindan gelir.
; Kurulumun ilk sayfasinda gecerli bir anahtar girilmeden devam edilemez.
; Sessiz kurulumda (/S) /KEY=KARA-XXXX-XXXX-XXXX parametresi zorunludur.

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"
!include "FileFunc.nsh"
!include "WinMessages.nsh"

!ifndef BUILD_UNINSTALLER

Var KaraEvKeyEdit
Var KaraEvKeyStatus
Var KaraEvKeyValue

; Anahtar listesini $PLUGINSDIR icine cikarir (bir kez).
Function __KaraEvExtractKeys
  IfFileExists "$PLUGINSDIR\karaev-keys.txt" __karaev_keys_ready
  InitPluginsDir
  File /oname=$PLUGINSDIR\karaev-keys.txt "${__FILEDIR__}\..\license-keys.txt"
__karaev_keys_ready:
FunctionEnd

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

; Giris: $R9 = aday anahtar. Cikis: $R8 = "1" (gecerli) ya da "0".
Function __KaraEvCheckKey
  StrCpy $R8 "0"
  StrCpy $0 $R9
  Call __KaraEvNormalizeKey
  StrCpy $R7 $0
  StrLen $R6 $R7
  ${If} $R6 != 16
    Return
  ${EndIf}
  Call __KaraEvExtractKeys
  ClearErrors
  FileOpen $R5 "$PLUGINSDIR\karaev-keys.txt" r
  ${If} ${Errors}
    Return
  ${EndIf}
__karaev_check_loop:
  FileRead $R5 $R4
  ${If} ${Errors}
    Goto __karaev_check_done
  ${EndIf}
  StrCpy $0 $R4
  Call __KaraEvNormalizeKey
  StrCmp $0 $R7 __karaev_check_found
  Goto __karaev_check_loop
__karaev_check_found:
  StrCpy $R8 "1"
__karaev_check_done:
  FileClose $R5
FunctionEnd

!macro customWelcomePage
  Page custom KaraEvKeyPageCreate KaraEvKeyPageLeave
!macroend

Function KaraEvKeyPageCreate
  !insertmacro MUI_HEADER_TEXT "Lisans Anahtari" "Kara Ev'i kurmak icin lisans anahtarini gir"
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0u 2u 300u 34u "Bu kurulumu tamamlamak icin gecerli bir lisans anahtari gerekir.$\r$\nAnahtarin yoksa kuruluma devam edilemez."
  Pop $0

  ${NSD_CreateLabel} 0u 42u 300u 10u "Lisans anahtari:"
  Pop $0

  ${NSD_CreateText} 0u 54u 300u 14u "$KaraEvKeyValue"
  Pop $KaraEvKeyEdit
  ${NSD_SetTextLimit} $KaraEvKeyEdit 40

  ${NSD_CreateLabel} 0u 74u 300u 30u ""
  Pop $KaraEvKeyStatus

  ${NSD_SetFocus} $KaraEvKeyEdit
  nsDialogs::Show
FunctionEnd

Function KaraEvKeyPageLeave
  ${NSD_GetText} $KaraEvKeyEdit $KaraEvKeyValue
  StrCpy $R9 $KaraEvKeyValue
  Call __KaraEvCheckKey
  ${If} $R8 != "1"
    ${If} $KaraEvKeyValue == ""
      StrCpy $0 "Lutfen lisans anahtarini gir."
    ${Else}
      StrCpy $0 "Gecersiz lisans anahtari. Anahtarini kontrol edip tekrar dene."
    ${EndIf}
    ${NSD_SetText} $KaraEvKeyStatus "$0"
    ${NSD_SetFocus} $KaraEvKeyEdit
    Abort
  ${EndIf}
FunctionEnd

!macro customInit
  ${GetParameters} $R0
  ${GetOptions} $R0 "/KEY=" $R1
  ${If} ${Errors}
    StrCpy $R1 ""
  ${EndIf}
  StrCpy $KaraEvKeyValue "$R1"
  ${If} ${Silent}
    StrCpy $R9 $R1
    Call __KaraEvCheckKey
    ${If} $R8 != "1"
      DetailPrint "Kara Ev: Gecerli bir lisans anahtari gerekli (/KEY=KARA-XXXX-XXXX-XXXX)."
      SetErrorLevel 2
      Quit
    ${EndIf}
  ${EndIf}
!macroend

!endif
