Dim shell, fso, appDir, electronCmd
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
appDir = "D:\my-password-manager\PersonalPasswordManager"

' Find electron executable
If fso.FileExists(appDir & "\node_modules\.bin\electron.cmd") Then
    electronCmd = """" & appDir & "\node_modules\.bin\electron.cmd"""
ElseIf fso.FileExists(appDir & "\node_modules\electron\dist\electron.exe") Then
    electronCmd = """" & appDir & "\node_modules\electron\dist\electron.exe"""
Else
    shell.Popup "ERROR: Electron not found!" & vbCrLf & vbCrLf & _
        "Open Command Prompt and run:" & vbCrLf & _
        "cd /d """ & appDir & """" & vbCrLf & _
        "npm install", 15, "Password Manager - Error", 0
    WScript.Quit 1
End If

' Build frontend if not built
If Not fso.FileExists(appDir & "\frontend\build\index.html") Then
    shell.Popup "Building frontend (please wait)...", 5, "Password Manager", 0
    shell.Run "cmd /c ""cd /d """ & appDir & """ && npm run build""", 0, True
End If

' Launch Electron with hidden window (0 = completely hidden)
shell.Run electronCmd & " """ & appDir & """", 0, False
