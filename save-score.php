<?php
$filePath = 'scores.txt';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $playerName = strip_tags(trim($_POST['playerName'] ?? 'Anónimo'));
    $score = intval($_POST['score'] ?? 0);
    $lines = intval($_POST['lines'] ?? 0);
    $level = intval($_POST['level'] ?? 1);
    $duration = strip_tags(trim($_POST['duration'] ?? '0:00'));
    $date = date('d/m/Y');

    $line = "$playerName|$score|$lines|$level|$duration|$date" . PHP_EOL;

    file_put_contents($filePath, $line, FILE_APPEND | LOCK_EX);
    echo 'Puntuación guardada correctamente.';
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!file_exists($filePath)) {
        echo json_encode([]);
        exit;
    }

    $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $scores = array_map(function ($line) {
        $parts = explode('|', $line);

        // Compatibilidad con formato anterior: nombre|score|fecha
        if (count($parts) === 3) {
            list($playerName, $score, $date) = $parts;
            return [
                'playerName' => trim($playerName),
                'score' => intval(trim($score)),
                'lines' => 0,
                'level' => 1,
                'duration' => '-',
                'date' => trim($date)
            ];
        }

        list($playerName, $score, $totalLines, $level, $duration, $date) = array_pad($parts, 6, '');

        return [
            'playerName' => trim($playerName),
            'score' => intval(trim($score)),
            'lines' => intval(trim($totalLines)),
            'level' => intval(trim($level)) ?: 1,
            'duration' => trim($duration) ?: '-',
            'date' => trim($date)
        ];
    }, $lines);

    usort($scores, function ($a, $b) {
        return $b['score'] - $a['score'];
    });

    echo json_encode(array_slice($scores, 0, 10));
} else {
    echo 'Método no permitido.';
}
?>
