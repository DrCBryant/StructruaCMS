<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

final class ContactDelivery
{
    public static function recipient(array $site): string
    {
        $recipient = $site['contactRecipient'] ?? '';
        if (!is_string($recipient) || !self::validAddress($recipient)) {
            throw new DomainException('Enter a valid notification email address.');
        }
        return $recipient;
    }

    private static function validAddress(string $address): bool
    {
        return $address === '' || (strlen($address) <= 254 && filter_var($address, FILTER_VALIDATE_EMAIL) !== false);
    }

    private static function configuration(): ?array
    {
        $host = getenv('STRUCTURA_SMTP_HOST') ?: '';
        $from = getenv('STRUCTURA_SMTP_FROM') ?: '';
        $port = filter_var(getenv('STRUCTURA_SMTP_PORT') ?: '587', FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 1, 'max_range' => 65535]]);
        $tls = getenv('STRUCTURA_SMTP_TLS') ?: 'starttls';
        $username = (string) getenv('STRUCTURA_SMTP_USERNAME');
        $password = (string) getenv('STRUCTURA_SMTP_PASSWORD');
        if (!extension_loaded('openssl') || !preg_match('/\A[a-zA-Z0-9.-]{1,253}\z/', $host)
            || $from === '' || !self::validAddress($from) || $port === false
            || !in_array($tls, ['starttls', 'smtps'], true) || ($username === '') !== ($password === '')) return null;
        return compact('host', 'from', 'port', 'tls', 'username', 'password');
    }

    public static function available(): bool
    {
        return self::configuration() !== null;
    }

    public static function notify(string $recipient, array $item): void
    {
        if ($recipient === '') return;
        $config = self::configuration();
        if ($config === null) {
            error_log('Contact notification is enabled but SMTP configuration is unavailable.');
            return;
        }
        try {
            foreach (['Exception', 'SMTP', 'PHPMailer'] as $class) {
                require_once __DIR__ . '/vendor/phpmailer/' . $class . '.php';
            }
            $mail = new PHPMailer(true);
            $mail->isSMTP();
            $mail->Host = $config['host'];
            $mail->Port = $config['port'];
            $mail->SMTPSecure = $config['tls'] === 'smtps' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Timeout = 5;
            $mail->getSMTPInstance()->Timelimit = 5;
            $mail->SMTPAuth = $config['username'] !== '';
            $mail->Username = $config['username'];
            $mail->Password = $config['password'];
            $mail->CharSet = PHPMailer::CHARSET_UTF8;
            $mail->setFrom($config['from'], 'Structura CMS');
            $mail->addAddress($recipient);
            $mail->addReplyTo($item['email']);
            $mail->Subject = 'New Structura CMS contact submission';
            $lines = ['Form: ' . $item['form'], 'Name: ' . $item['name'], 'Email: ' . $item['email'], '', $item['message']];
            foreach ($item['answers'] ?? [] as $answer) {
                $lines[] = $answer['label'] . ': ' . $answer['value'];
            }
            $mail->Body = implode("\r\n", $lines);
            $mail->send();
        } catch (Throwable $failure) {
            error_log('Contact notification delivery failed (' . $failure::class . '). Submission remains in the inbox.');
        }
    }
}
