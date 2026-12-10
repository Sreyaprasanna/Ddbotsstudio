<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $chatbot['name'] }}</title>

    @viteReactRefresh
    @vite('resources/js/widget.jsx')
</head>
<body style="margin: 0;">
    <div
        id="chatbot-root"
        data-chatbot="{{ json_encode($chatbot) }}"
        data-menu-url="{{ $menuUrl }}"
        data-select-url="{{ $selectUrl }}"
    ></div>
</body>
</html>
