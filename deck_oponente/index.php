<?php
header('Content-Type: text/html; charset=utf-8');

$images = glob(__DIR__ . DIRECTORY_SEPARATOR . '*.png') ?: [];
sort($images, SORT_NATURAL | SORT_FLAG_CASE);

echo '<!doctype html><html lang="en"><meta charset="utf-8"><title>Opponent deck images</title><body>';
foreach ($images as $image) {
    $name = basename($image);
    $href = rawurlencode($name);
    $label = htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    echo '<a href="' . $href . '">' . $label . '</a><br>';
}
echo '</body></html>';
