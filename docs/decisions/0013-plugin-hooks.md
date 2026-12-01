# 0013. Initial plugin hooks

Give each block registry a request-local dispatcher. Plugin registration closures may receive it as a second argument, preserving one-argument closures. Execute callbacks synchronously in ascending priority and registration order. Expose an action before page publication under the existing write lock, actions before and after known widget rendering, and a string filter for rendered widget markup. A rejected pre-publication action prevents the page write; render errors propagate rather than being silently ignored. Plugins are trusted and own the safety of markup they add.

These hooks do not provide durable post-commit notifications or asynchronous delivery. Further lifecycle hooks, dependency handling and extension points remain required.
