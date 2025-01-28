<?php
$filePath = 'scores.txt';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $playerName = strip_tags(trim($_POST['playerName'] ?? 'Anónimo'));
    $score = intval($_POST['score'] ?? 0);
    $date = date('d/m/Y'); // Formato más limpio de fecha

    $line = "$playerName|$score|$date" . PHP_EOL;

    try {
        file_put_contents($filePath, $line, FILE_APPEND | LOCK_EX);
        echo "Puntuación guardada correctamente.";
    } catch (Exception $e) {
        echo "Error al guardar la puntuación: " . $e->getMessage();
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($filePath)) {
        $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        $scores = array_map(function ($line) {
            list($playerName, $score, $date) = explode('|', $line);
            return [
                'playerName' => trim($playerName),
                'score' => intval(trim($score)),
                'date' => trim($date)
            ];
        }, $lines);

        // Ordenar por puntuación descendente
        usort($scores, function ($a, $b) {
            return $b['score'] - $a['score'];
        });

        // Limitar a las 10 mejores puntuaciones
        echo json_encode(array_slice($scores, 0, 10));
    } else {
        echo json_encode([]);
    }
} else {
    echo "Método no permitido.";
}
?>
