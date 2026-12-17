; Siles Empire – Windows-Installationsfenster (Inno Setup)
; Kleines Fenster im Querformat: Bild vom Hauptbildschirm, Installationsbalken mit Prozentzahl.
#define AppName "Siles Empire"
#ifndef AppVersion
  #define AppVersion "1.0"
#endif
#ifndef PakDir
  #define PakDir "..\pak"
#endif

[Setup]
AppId={{6B1E3C2A-5D4F-4E8B-9A71-51E5C0E5A001}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=Silescrow
SetupIconFile=icon.ico
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
OutputDir=..\dist
OutputBaseFilename=Siles.Empire.Setup
Compression=lzma2/fast
SolidCompression=no
LZMAUseSeparateProcess=yes
; V1.7: über 5 GB Original-Modelle → aufgeteilt: „Siles.Empire.Setup.exe“ + „Siles.Empire.Setup-1.bin“, „-2.bin“ … (mit Punkten: GitHub macht aus Leerzeichen Punkte, die Teile müssen genau so heißen) (je unter 2 GB, Grenze von GitHub)
; Alle Dateien in DENSELBEN Ordner laden und die .exe starten.
DiskSpanning=yes
DiskSliceSize=2000000000
SlicesPerDisk=1
WizardStyle=classic
ShowLanguageDialog=yes
LanguageDetectionMethod=uilanguage
WizardSizePercent=100
ArchitecturesInstallIn64BitMode=x64compatible
ArchitecturesAllowed=x64compatible
UninstallDisplayName={#AppName}
UninstallDisplayIcon={app}\Siles Empire.exe

[Languages]
Name: "de"; MessagesFile: "compiler:Languages\German.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"
Name: "zh"; MessagesFile: "ChineseSimplified.isl"
Name: "ru"; MessagesFile: "compiler:Languages\Russian.isl"
Name: "fr"; MessagesFile: "compiler:Languages\French.isl"
Name: "pl"; MessagesFile: "compiler:Languages\Polish.isl"
Name: "es"; MessagesFile: "compiler:Languages\Spanish.isl"
Name: "pt"; MessagesFile: "compiler:Languages\Portuguese.isl"
Name: "ja"; MessagesFile: "compiler:Languages\Japanese.isl"

[CustomMessages]
de.Done=Siles Empire wurde installiert. Viel Spaß!
en.Done=Siles Empire has been installed. Have fun!
tr.Done=Siles Empire yüklendi. İyi eğlenceler!
zh.Done=Siles Empire 已安装。祝你玩得开心！
ru.Done=Siles Empire установлена. Приятной игры!
fr.Done=Siles Empire est installé. Amuse-toi bien !
pl.Done=Siles Empire zostało zainstalowane. Miłej zabawy!
es.Done=Siles Empire se ha instalado. ¡Diviértete!
pt.Done=Siles Empire foi instalado. Diverte-te!
ja.Done=Siles Empire のインストールが完了しました。楽しんでね！
de.StartNow=Siles Empire jetzt starten
en.StartNow=Start Siles Empire now
tr.StartNow=Siles Empire'ı şimdi başlat
zh.StartNow=立即启动 Siles Empire
ru.StartNow=Запустить Siles Empire
fr.StartNow=Lancer Siles Empire maintenant
pl.StartNow=Uruchom teraz Siles Empire
es.StartNow=Iniciar Siles Empire ahora
pt.StartNow=Iniciar Siles Empire agora
ja.StartNow=今すぐ Siles Empire を起動

[Files]
Source: "..\dist\win-unpacked\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "{#PakDir}\*.pak"; DestDir: "{app}\Data"; Flags: ignoreversion
Source: "welcome.bmp"; Flags: dontcopy
Source: "install.bmp"; Flags: dontcopy
Source: "finish.bmp"; Flags: dontcopy

[Dirs]
Name: "{app}\Mods"; Permissions: users-modify
Name: "{app}\Saves"; Permissions: users-modify
Name: "{app}\Screenshots"; Permissions: users-modify

[INI]
Filename: "{app}\settings.ini"; Section: "Game"; Key: "lang"; String: "{language}"

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\Siles Empire.exe"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\Siles Empire.exe"

[Run]
Filename: "{app}\Siles Empire.exe"; Description: "{cm:StartNow}"; Flags: nowait postinstall skipifsilent

[Code]
var
  PctLabel: TLabel;

function Img(const FileName: String; Parent: TWinControl; L, T, W, H: Integer): TBitmapImage;
begin
  ExtractTemporaryFile(FileName);
  Result := TBitmapImage.Create(WizardForm);
  Result.Parent := Parent;
  Result.SetBounds(L, T, W, H);
  Result.Stretch := True;
  Result.Bitmap.LoadFromFile(ExpandConstant('{tmp}\') + FileName);
end;

procedure InitializeWizard;
var
  I: TBitmapImage;
begin
  // Willkommen: das ganze Bild im Querformat füllt das Fenster
  WizardForm.WizardBitmapImage.Visible := False;
  I := Img('welcome.bmp', WizardForm.WelcomePage, 0, 0, WizardForm.WelcomePage.Width, WizardForm.WelcomePage.Height);
  I.BringToFront;

  // Installieren: Bild oben, darunter Balken und Prozentzahl
  I := Img('install.bmp', WizardForm.InstallingPage, 0, 0, WizardForm.InstallingPage.Width, ScaleY(150));
  WizardForm.StatusLabel.Top := ScaleY(160);
  WizardForm.FilenameLabel.Visible := False;
  WizardForm.ProgressGauge.Top := ScaleY(182);
  WizardForm.ProgressGauge.Height := ScaleY(22);
  PctLabel := TLabel.Create(WizardForm);
  PctLabel.Parent := WizardForm.InstallingPage;
  PctLabel.AutoSize := False;
  PctLabel.Alignment := taCenter;
  PctLabel.SetBounds(0, ScaleY(210), WizardForm.InstallingPage.Width, ScaleY(22));
  PctLabel.Font.Size := 12;
  PctLabel.Font.Style := [fsBold];
  PctLabel.Caption := '0 %';

  // Fertig: Bild oben, darunter Text und „Jetzt starten“
  WizardForm.WizardBitmapImage2.Visible := False;
  I := Img('finish.bmp', WizardForm.FinishedPage, 0, 0, WizardForm.FinishedPage.Width, ScaleY(200));
  WizardForm.FinishedHeadingLabel.Visible := False;
  WizardForm.FinishedLabel.SetBounds(ScaleX(16), ScaleY(208), WizardForm.FinishedPage.Width - ScaleX(32), ScaleY(40));
  WizardForm.FinishedLabel.Caption := CustomMessage('Done');
  WizardForm.RunList.SetBounds(ScaleX(16), ScaleY(252), WizardForm.FinishedPage.Width - ScaleX(32), ScaleY(40));
end;

procedure CurInstallProgressChanged(CurProgress, MaxProgress: Integer);
begin
  if MaxProgress > 0 then
    PctLabel.Caption := IntToStr((CurProgress * 100) div MaxProgress) + ' %';
end;
