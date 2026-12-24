Unicode true
SetCompressor lzma
SetCompressorDictSize 64

!include "MUI2.nsh"
!include "FileFunc.nsh"

!define APP_NAME "Дом с Алисой для ПК"
!define APP_VERSION "1.2.0"
!define PUBLISHER "morstq"
!ifndef SRC_DIR
  !define SRC_DIR "${__FILEDIR__}\YandexHomePC-win32-x64"
!endif
!ifndef ICON_FILE
  !define ICON_FILE "${__FILEDIR__}\..\app\assets\icon.ico"
!endif
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\YandexHomePC"
!define INSTALL_KEY "Software\YandexHomePC"

Name "${APP_NAME}"
!ifndef OUT_FILE
  !define OUT_FILE "${__FILEDIR__}\Yandex-Smart-Home-PC-Setup.exe"
!endif
OutFile "${OUT_FILE}"
InstallDir "$LOCALAPPDATA\YandexHomePC"
InstallDirRegKey HKCU "${INSTALL_KEY}" "InstallDir"
RequestExecutionLevel user
ShowInstDetails show
ShowUninstDetails show

VIProductVersion "1.2.0.0"
VIAddVersionKey /LANG=1049 "ProductName" "${APP_NAME}"
VIAddVersionKey /LANG=1049 "FileDescription" "Установщик умного дома Яндекса для ПК"
VIAddVersionKey /LANG=1049 "CompanyName" "${PUBLISHER}"
VIAddVersionKey /LANG=1049 "FileVersion" "${APP_VERSION}"

!define MUI_ICON "${ICON_FILE}"
!define MUI_UNICON "${ICON_FILE}"
!define MUI_WELCOMEPAGE_TITLE "Установка умного дома для ПК"
!define MUI_WELCOMEPAGE_TEXT "Комнаты, устройства и сценарии умного дома Яндекса в красивом окне для компьютера, с Liquid Glass.$\r$\n$\r$\nВход выполняется через официальный OAuth Яндекса — никакой код копировать не нужно. Программа установится в папку пользователя, права администратора не нужны."
!define MUI_FINISHPAGE_RUN "$INSTDIR\YandexHomePC.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Запустить умный дом"
!define MUI_ABORTWARNING

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"

Section "Дом с Алисой для ПК" SecMain
  SectionIn RO
  nsExec::Exec 'taskkill /IM YandexHomePC.exe /F'
  Pop $0

  SetOutPath "$INSTDIR"
  File /r "${SRC_DIR}\*.*"

  WriteRegStr HKCU "${INSTALL_KEY}" "InstallDir" "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\Дом с Алисой для ПК.lnk" "$INSTDIR\YandexHomePC.exe" "" "$INSTDIR\YandexHomePC.exe" 0
  CreateDirectory "$SMPROGRAMS\Дом с Алисой для ПК"
  CreateShortcut "$SMPROGRAMS\Дом с Алисой для ПК\Дом с Алисой для ПК.lnk" "$INSTDIR\YandexHomePC.exe" "" "$INSTDIR\YandexHomePC.exe" 0
  CreateShortcut "$SMPROGRAMS\Дом с Алисой для ПК\Удалить.lnk" "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\YandexHomePC.exe"
  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNINST_KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1

  ${GetOptions} $CMDLINE "/RELAUNCH=" $R0
  IfErrors +2
  Exec '"$INSTDIR\YandexHomePC.exe"'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /IM YandexHomePC.exe /F'
  Pop $0
  Delete "$DESKTOP\Дом с Алисой для ПК.lnk"
  Delete "$SMPROGRAMS\Дом с Алисой для ПК\Дом с Алисой для ПК.lnk"
  Delete "$SMPROGRAMS\Дом с Алисой для ПК\Удалить.lnk"
  RMDir "$SMPROGRAMS\Дом с Алисой для ПК"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir /r /REBOOTOK "$INSTDIR"
  RMDir /r "$APPDATA\Дом с Алисой для ПК"
  RMDir /r "$APPDATA\yandex-home-pc"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Дом с Алисой для ПК"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "yandex-home-pc"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "YandexHomePC"
  DeleteRegKey HKCU "${UNINST_KEY}"
  DeleteRegKey HKCU "${INSTALL_KEY}"
SectionEnd
