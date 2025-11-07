```markdown
# Copilot Toggle (clipboard-safe)

[English](#english) | [한국어](#korean)

---

## <a id="english"></a>English

### Overview

A VS Code extension that provides a status bar button and command to toggle GitHub Copilot on/off at workspace scope. The key feature is **automatic clipboard clearing** before enabling Copilot, helping prevent sensitive data from being inadvertently sent to AI services.

### Features

- 🔄 **One-click toggle** - Simple status bar button shows Copilot status (On/Off)
- 🔒 **Clipboard-safe** - Automatically clears clipboard before enabling Copilot
- ⚙️ **Configurable** - Customize clipboard clear command for your system
- 🌍 **Cross-platform** - Works on Windows, macOS, and Linux with smart defaults
- 💾 **State persistence** - Remembers original settings across VS Code restarts

### Why Clipboard Clearing?

When working with sensitive information (API keys, tokens, private keys, credentials), developers sometimes copy these values to the clipboard. If Copilot is enabled while sensitive data is in the clipboard, there's a risk it could be inadvertently accessed. This extension helps mitigate that risk by clearing the clipboard before enabling Copilot.

### Installation

#### From VSIX (Manual)
1. Download the `.vsix` file
2. In VS Code: Extensions → `...` → Install from VSIX
3. Select the downloaded file

#### From Source (Development)
```bash
npm install
npm run compile
# Press F5 to run in Extension Development Host
# Or package: vsce package
```

### Usage

1. **Toggle via Status Bar**: Click the `Copilot: On/Off` button in the status bar
2. **Toggle via Command**: Open Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run `Toggle Copilot (clipboard-safe)`
3. **Toggle via Keyboard**: Use `Ctrl+Alt+/` (when editor has focus)

When **enabling** Copilot:
- Progress notification appears: "Clearing clipboard before enabling Copilot"
- Clipboard is cleared using configured command
- Original Copilot setting is restored
- Success message confirms completion

When **disabling** Copilot:
- Current workspace setting is saved
- Copilot is disabled for workspace only

### Configuration

Open VS Code settings and search for `copilotToggle`:

#### `copilotToggle.clipboardClearCommand` (string)
Shell command to clear the clipboard. If empty, uses platform-aware defaults:

- **Windows**: `echo. | clip` (empty line to clipboard)
- **macOS**: `printf '' | pbcopy`
- **Linux (Wayland)**: `wl-copy --clear`
- **Linux (X11)**: `printf '' | xclip -selection clipboard`

Example custom command:
```json
{
  "copilotToggle.clipboardClearCommand": "your-custom-command-here"
}
```

#### `copilotToggle.clearTimeoutMs` (number)
Timeout in milliseconds for clipboard clear command (default: 2000).

### Best Practices

✅ **DO:**
- Use this extension when working with sensitive information
- Keep clipboard clear when not actively needed
- Verify the default clipboard command works on your system

❌ **DON'T:**
- Copy sensitive credentials to clipboard unnecessarily
- Assume clipboard clearing provides 100% security (it's one layer of defense)

### Limitations

- Requires clipboard utilities installed on your system (pbcopy/wl-copy/xclip/clip)
- Some environments (remote desktop clipboard forwarding, clipboard managers) may bypass clearing
- Works at workspace scope only (each VS Code window toggles independently)

### Keyboard Shortcut

Default: `Ctrl+Alt+/` (when editor has focus)

To customize, add to your `keybindings.json`:
```json
{
  "command": "copilotToggle.toggle",
  "key": "your-preferred-shortcut"
}
```

### License

MIT License - See [LICENSE](LICENSE) file for details.

---

## <a id="korean"></a>한국어

### 개요

GitHub Copilot을 워크스페이스 범위에서 간편하게 켜고 끌 수 있는 VS Code 확장입니다. 핵심 기능은 Copilot을 켤 때 **자동으로 클립보드를 비워서** 민감한 데이터가 의도치 않게 AI 서비스로 전송되는 것을 방지하는 것입니다.

### 주요 기능

- 🔄 **원클릭 토글** - 상태바 버튼으로 Copilot 상태 표시 및 토글 (On/Off)
- 🔒 **클립보드 안전** - Copilot 활성화 전 자동으로 클립보드 클리어
- ⚙️ **설정 가능** - 시스템에 맞는 클립보드 클리어 명령 커스터마이징
- 🌍 **크로스 플랫폼** - Windows, macOS, Linux에서 작동 (플랫폼별 기본값 제공)
- 💾 **상태 유지** - VS Code 재시작 후에도 원래 설정 복원

### 왜 클립보드를 비워야 하나요?

민감한 정보(API 키, 토큰, 개인키, 인증 정보 등)를 다룰 때 개발자는 때때로 이런 값들을 클립보드에 복사합니다. 클립보드에 민감한 데이터가 있는 상태에서 Copilot을 켜면 의도치 않게 접근될 위험이 있습니다. 이 확장은 Copilot 활성화 전에 클립보드를 비워서 그런 위험을 줄여줍니다.

### 설치 방법

#### VSIX 파일로 설치 (수동)
1. `.vsix` 파일 다운로드
2. VS Code에서: 확장 → `...` → VSIX에서 설치
3. 다운로드한 파일 선택

#### 소스에서 설치 (개발용)
```bash
npm install
npm run compile
# F5를 눌러 Extension Development Host에서 실행
# 또는 패키징: vsce package
```

### 사용 방법

1. **상태바로 토글**: 상태바의 `Copilot: On/Off` 버튼 클릭
2. **명령으로 토글**: 명령 팔레트 (`Ctrl+Shift+P` / `Cmd+Shift+P`) 열고 `Toggle Copilot (clipboard-safe)` 실행
3. **키보드로 토글**: `Ctrl+Alt+/` 사용 (에디터에 포커스가 있을 때)

Copilot **활성화** 시:
- 진행 알림 표시: "Clearing clipboard before enabling Copilot"
- 설정된 명령으로 클립보드 클리어
- 원래 Copilot 설정 복원
- 완료 메시지 확인

Copilot **비활성화** 시:
- 현재 워크스페이스 설정 저장
- 워크스페이스 범위에서만 Copilot 비활성화

### 설정

VS Code 설정에서 `copilotToggle` 검색:

#### `copilotToggle.clipboardClearCommand` (문자열)
클립보드를 비울 쉘 명령어. 비어있으면 플랫폼별 기본값 사용:

- **Windows**: `echo. | clip` (빈 줄을 클립보드에 복사)
- **macOS**: `printf '' | pbcopy`
- **Linux (Wayland)**: `wl-copy --clear`
- **Linux (X11)**: `printf '' | xclip -selection clipboard`

커스텀 명령 예시:
```json
{
  "copilotToggle.clipboardClearCommand": "여기에-사용자-정의-명령"
}
```

#### `copilotToggle.clearTimeoutMs` (숫자)
클립보드 클리어 명령의 타임아웃 (밀리초 단위, 기본값: 2000).

### 권장 사항

✅ **이렇게 하세요:**
- 민감한 정보를 다룰 때 이 확장 사용
- 필요하지 않을 때는 클립보드를 비운 상태로 유지
- 기본 클립보드 명령이 시스템에서 작동하는지 확인

❌ **이렇게 하지 마세요:**
- 민감한 인증 정보를 불필요하게 클립보드에 복사
- 클립보드 클리어가 100% 보안을 제공한다고 가정 (방어의 한 계층일 뿐)

### 제한사항

- 시스템에 클립보드 유틸리티 설치 필요 (pbcopy/wl-copy/xclip/clip)
- 일부 환경(원격 데스크탑 클립보드 포워딩, 클립보드 매니저)에서는 클리어가 우회될 수 있음
- 워크스페이스 범위에서만 작동 (각 VS Code 창은 독립적으로 토글)

### 키보드 단축키

기본값: `Ctrl+Alt+/` (에디터에 포커스가 있을 때)

커스터마이징하려면 `keybindings.json`에 추가:
```json
{
  "command": "copilotToggle.toggle",
  "key": "원하는-단축키"
}
```

### 라이선스

MIT License - 자세한 내용은 [LICENSE](LICENSE) 파일 참조.

---

**Enjoy coding safely! 🚀**
```