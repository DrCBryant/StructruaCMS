<?php
declare(strict_types=1);

if ($post) {
    try {
        if ($action === 'export') {
            $format = field($_POST, 'format');
            if (!in_array($format, ['json', 'csv'], true)) throw new DomainException('Choose a valid export format.');
            $items = $store->locked(function () use ($store): array {
                $site = $store->read('site');
                return $store->submissions($site);
            });
            header('Cache-Control: no-store');
            if ($format === 'json') {
                $output = json_encode(['schemaVersion' => 1, 'submissions' => $items], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
                header('Content-Type: application/json; charset=UTF-8');
                header('Content-Disposition: attachment; filename="structura-submissions.json"');
                echo $output;
                return;
            }
            $safeCell = static function (string $value): string {
                return preg_match('/\A(?:[\p{Z}\p{Cf}\x00-\x20]*[=+\-@]|[\p{Z}\p{Cf}\x00-\x20]*[\t\r\n])/u', $value)
                    ? "'" . $value : $value;
            };
            $stream = fopen('php://temp', 'w+b');
            if ($stream === false) throw new RuntimeException('Unable to prepare the export.');
            $columns = ['id', 'created_utc', 'page', 'widget', 'form', 'name', 'email', 'message'];
            for ($index = 1; $index <= 12; $index++) {
                array_push($columns, 'answer_' . $index . '_label', 'answer_' . $index . '_type', 'answer_' . $index . '_value');
            }
            fputcsv($stream, $columns, ',', '"', '', "\r\n");
            foreach ($items as $item) {
                $row = [$item['id'], gmdate('Y-m-d\TH:i:s\Z', $item['created']), $item['page'], $item['widget'],
                    $item['form'], $item['name'], $item['email'], $item['message']];
                for ($index = 0; $index < 12; $index++) {
                    $answer = $item['answers'][$index] ?? null;
                    array_push($row, $answer['label'] ?? '', $answer['type'] ?? '', $answer['value'] ?? '');
                }
                fputcsv($stream, array_map($safeCell, $row), ',', '"', '', "\r\n");
            }
            rewind($stream);
            header('Content-Type: text/csv; charset=UTF-8');
            header('Content-Disposition: attachment; filename="structura-submissions.csv"');
            fpassthru($stream);
            fclose($stream);
            return;
        }
        if ($action !== 'delete' || field($_POST, 'confirm') !== 'yes') throw new DomainException('Confirm deletion first.');
        $id = field($_POST, 'id');
        $store->locked(function () use ($store, $id): void {
            $site = $store->read('site');
            $items = $store->submissions($site);
            $store->deleteSubmission($site, $items, $id);
        }, true);
        go(['route' => 'submissions']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
[$site, $submissions] = $store->locked(function () use ($store): array {
    $site = $store->read('site');
    return [$site, $store->submissions($site)];
});
render('submissions', compact('site', 'submissions', 'problem'));
