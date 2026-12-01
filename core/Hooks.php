<?php
declare(strict_types=1);

final class Hooks
{
    private array $listeners = [];

    public function on(string $name, callable $callback, int $priority = 10): void
    {
        if (strlen($name) > 100 || preg_match('/\A[a-z][a-zA-Z0-9_.-]*\z/', $name) !== 1
            || $priority < -1000 || $priority > 1000) throw new InvalidArgumentException('Invalid hook registration.');
        $this->listeners[$name][$priority][] = $callback;
    }

    public function emit(string $name, mixed ...$arguments): void
    {
        $groups = $this->listeners[$name] ?? [];
        ksort($groups, SORT_NUMERIC);
        foreach ($groups as $callbacks) foreach ($callbacks as $callback) $callback(...$arguments);
    }

    public function filter(string $name, mixed $value, mixed ...$arguments): mixed
    {
        $groups = $this->listeners[$name] ?? [];
        ksort($groups, SORT_NUMERIC);
        foreach ($groups as $callbacks) foreach ($callbacks as $callback) $value = $callback($value, ...$arguments);
        return $value;
    }
}
