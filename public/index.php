<?php

require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['title']) && trim($_POST['title']) !== '') {
        $pdo->prepare('INSERT INTO todos (title) VALUES (?)')
            ->execute([trim($_POST['title'])]);
    } elseif (isset($_POST['toggle_id'])) {
        $pdo->prepare('UPDATE todos SET done = NOT done WHERE id = ?')
            ->execute([$_POST['toggle_id']]);
    } elseif (isset($_POST['delete_id'])) {
        $pdo->prepare('DELETE FROM todos WHERE id = ?')
            ->execute([$_POST['delete_id']]);
    }
    header('Location: /');
    exit;
}

$todos = $pdo->query('SELECT * FROM todos ORDER BY id DESC')->fetchAll();
?>
<!DOCTYPE html>
<html>
<head><title>myapps dev todo</title></head>
<body>
  <h1>Todos (MariaDB demo)</h1>
  <form method="post">
    <input type="text" name="title" placeholder="New todo" required>
    <button type="submit">Add</button>
  </form>
  <ul>
    <?php foreach ($todos as $todo): ?>
      <li>
        <form method="post" style="display:inline">
          <input type="hidden" name="toggle_id" value="<?= $todo['id'] ?>">
          <button type="submit">
            <?= $todo['done'] ? '[x]' : '[ ]' ?>
          </button>
        </form>
        <?= htmlspecialchars($todo['title']) ?>
        <form method="post" style="display:inline">
          <input type="hidden" name="delete_id" value="<?= $todo['id'] ?>">
          <button type="submit">delete</button>
        </form>
      </li>
    <?php endforeach; ?>
  </ul>
</body>
</html>
