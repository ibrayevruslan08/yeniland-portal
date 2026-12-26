# Проверки портала

Нужны Node и Playwright (Chromium).

```bash
python3 -m http.server 8765                      # из корня сайта
node tests/mock/server.js backend/Code.gs 8790   # Code.gs в Node, таблица в памяти
node tests/agent-flow.js     # агент без сервера: регистрация, фильтры, генплан, все 42 юнита, калькулятор, КП, PDF, WhatsApp, телефон
node tests/kp-flow.js                 # панель КП: добавление, автосохранение, переключатели, отправка во все каналы, реестр (ONLY=computer|phone — одна часть)
node tests/sends-server.test.js        # реестр отправок на сервере (без браузера)
node tests/server-flow.js    # с сервером: два устройства, дубли, админка, «продан»/«резерв», цена из админки, сброс пароля, блокировка
node tests/google-server.test.js        # вход через Google на сервере: поддельные и чужие токены, привязка, блокировка (сам запускает сервер)
GOOGLE_CLIENT_ID=123-abc.apps.googleusercontent.com node tests/mock/server.js backend/Code.gs 8791 &
node tests/google-flow.js              # вход через Google в браузере (вместо кнопки Google подставная)
node tests/fx.test.js                  # валюты КП: пересчёт сумм, курс, текст WhatsApp (без браузера)
```

Каждая строка выводит `OK` или `FAIL`, в конце `ALL OK`. Пароль админа берётся из `backend/Code.gs` (значение по умолчанию) или из переменной `ADMIN`.

## Языки
- `LANG_UI=en node tests/i18n-collect.js` — проходит все экраны, PDF и текст WhatsApp на одном языке и пишет непереведённые фразы в `/tmp/shots/missing-<lang>.json`.
- `node tests/i18n-check.js` — EN/TR/PL/DE: нет русского текста, нет горизонтальной прокрутки на компьютере и телефоне, страницы PDF и текст WhatsApp сохраняются для просмотра.

Переводы лежат в `i18n/dict.js` (панель КП: `i18n/kp.js`) строками `[русский шаблон, en, tr, pl, de]`; числа записаны как `{0}`, `{1}`….
