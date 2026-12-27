; jvstus Windows Setup Installer (NSIS 3 Modern UI 2)
; Per-user install under $LOCALAPPDATA\Programs\jvstus (no UAC elevation required)

Unicode true

!ifndef VERSION
  !define VERSION "0.5.0"
!endif

!ifndef OUTFILE
  !define OUTFILE "..\..\dist\jvstus-${VERSION}-windows-x86_64-setup.exe"
!endif

!define APP_NAME "jvstus"
!define APP_PUBLISHER "cinderflaer"
!define APP_URL "https://github.com/cinderflaer/jvstus"
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\jvstus"
!define ENV_KEY "Environment"
!define HWND_BROADCAST 0xffff
!define WM_SETTINGCHANGE 0x001A

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "WordFunc.nsh"

Name "${APP_NAME} ${VERSION}"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\jvstus"
InstallDirRegKey HKCU "${UNINST_KEY}" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma

!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\jvstus.exe"
!define MUI_FINISHPAGE_RUN_PARAMETERS "$INSTDIR\examples\ui_demo.jvstus"
!define MUI_FINISHPAGE_RUN_TEXT "Run jvstus native UI demo"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "..\..\LICENSE"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

Section "jvstus (required)" SecMain
  SectionIn RO

  SetOutPath "$INSTDIR"
  File "..\..\dist\jvstus.exe"
  File "..\..\LICENSE"
  File "..\..\README.md"

  SetOutPath "$INSTDIR\examples"
  File "..\..\examples\hello.jvstus"
  File "..\..\examples\countdown.jvstus"
  File "..\..\examples\layers.jvstus"
  File "..\..\examples\ui_demo.jvstus"

  ; Write uninstaller
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  ; Add $INSTDIR to HKCU\Environment\Path without duplicates
  ReadRegStr $0 HKCU "${ENV_KEY}" "Path"
  ${If} $0 == ""
    WriteRegExpandStr HKCU "${ENV_KEY}" "Path" "$INSTDIR"
  ${Else}
    StrCpy $1 ";$0;"
    StrCpy $2 ";$INSTDIR;"
    ${WordFind} "$1" "$2" "E+1" $3
    ${If} ${Errors}
      WriteRegExpandStr HKCU "${ENV_KEY}" "Path" "$0;$INSTDIR"
    ${EndIf}
  ${EndIf}
  SendMessage ${HWND_BROADCAST} ${WM_SETTINGCHANGE} 0 "STR:Environment" /TIMEOUT=5000

  ; Register .jvstus file association (per-user)
  WriteRegStr HKCU "Software\Classes\.jvstus" "" "jvstus.Script"
  WriteRegStr HKCU "Software\Classes\jvstus.Script" "" "jvstus Script"
  WriteRegStr HKCU "Software\Classes\jvstus.Script\DefaultIcon" "" "$INSTDIR\jvstus.exe,0"
  WriteRegStr HKCU "Software\Classes\jvstus.Script\shell\open\command" "" '"$INSTDIR\jvstus.exe" "%1"'

  ; Start Menu shortcuts
  CreateDirectory "$SMPROGRAMS\${APP_NAME}"
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\jvstus REPL.lnk" "$INSTDIR\jvstus.exe" "--repl" "$INSTDIR\jvstus.exe" 0
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\jvstus UI Demo.lnk" "$INSTDIR\jvstus.exe" '"$INSTDIR\examples\ui_demo.jvstus"' "$INSTDIR\jvstus.exe" 0
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\Uninstall jvstus.lnk" "$INSTDIR\Uninstall.exe"

  ; Add/Remove Programs metadata
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "${UNINST_KEY}" "URLInfoAbout" "${APP_URL}"
  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\jvstus.exe,0"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  ; Remove Start Menu shortcuts
  Delete "$SMPROGRAMS\${APP_NAME}\jvstus REPL.lnk"
  Delete "$SMPROGRAMS\${APP_NAME}\jvstus UI Demo.lnk"
  Delete "$SMPROGRAMS\${APP_NAME}\Uninstall jvstus.lnk"
  RMDir "$SMPROGRAMS\${APP_NAME}"

  ; Remove .jvstus file association
  DeleteRegKey HKCU "Software\Classes\.jvstus"
  DeleteRegKey HKCU "Software\Classes\jvstus.Script"

  ; Remove $INSTDIR from HKCU\Environment\Path
  ReadRegStr $0 HKCU "${ENV_KEY}" "Path"
  ${If} $0 != ""
    ${WordReplace} ";$0;" ";$INSTDIR;" ";" "+" $1
    StrLen $2 $1
    ${If} $2 >= 2
      StrCpy $1 $1 -1 1
    ${Else}
      StrCpy $1 ""
    ${EndIf}
    ${If} $1 == ""
      DeleteRegValue HKCU "${ENV_KEY}" "Path"
    ${Else}
      WriteRegExpandStr HKCU "${ENV_KEY}" "Path" "$1"
    ${EndIf}
    SendMessage ${HWND_BROADCAST} ${WM_SETTINGCHANGE} 0 "STR:Environment" /TIMEOUT=5000
  ${EndIf}

  ; Remove installed files
  Delete "$INSTDIR\examples\hello.jvstus"
  Delete "$INSTDIR\examples\countdown.jvstus"
  Delete "$INSTDIR\examples\layers.jvstus"
  Delete "$INSTDIR\examples\ui_demo.jvstus"
  RMDir "$INSTDIR\examples"
  Delete "$INSTDIR\jvstus.exe"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\README.md"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"

  ; Remove Add/Remove Programs entry
  DeleteRegKey HKCU "${UNINST_KEY}"
SectionEnd
