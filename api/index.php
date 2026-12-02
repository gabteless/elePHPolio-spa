<?php

// API REST do elePHPolio. Todas as respostas são JSON.

header('Content-Type: application/json; charset=utf-8');

const STATUS = ['nao_lido', 'lendo', 'lido'];
const LIMITE_RESENHA = 120;

function responder($dados, $codigo = 200)
{
    http_response_code($codigo);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

function erro($mensagem, $codigo = 422)
{
    responder(['erro' => $mensagem], $codigo);
}

function corpo()
{
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

function buscarLivro(PDO $pdo, $id)
{
    $stmt = $pdo->prepare('SELECT * FROM livros WHERE id = :id');
    $stmt->execute([':id' => $id]);
    $livro = $stmt->fetch();

    if (!$livro) {
        erro('Livro não encontrado.', 404);
    }

    return formatarLivro($livro);
}

function formatarLivro(array $livro)
{
    $livro['id'] = (int) $livro['id'];
    $livro['ano_publicacao'] = $livro['ano_publicacao'] !== null ? (int) $livro['ano_publicacao'] : null;
    $livro['nota'] = $livro['nota'] !== null ? (int) $livro['nota'] : null;

    return $livro;
}

function validarLivro(array $dados)
{
    $titulo = trim($dados['titulo'] ?? '');
    $autor = trim($dados['autor'] ?? '');
    $ano = $dados['ano_publicacao'] ?? null;
    $status = $dados['status'] ?? 'nao_lido';

    if ($titulo === '') {
        erro('O nome do livro é obrigatório.');
    }
    if (mb_strlen($titulo) > 255 || mb_strlen($autor) > 255) {
        erro('Nome do livro e autor podem ter no máximo 255 caracteres.');
    }
    if ($ano === '' || $ano === null) {
        $ano = null;
    } else {
        $ano = filter_var($ano, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => (int) date('Y')]]);
        if ($ano === false) {
            erro('Informe um ano de publicação válido.');
        }
    }
    if (!in_array($status, STATUS, true)) {
        erro('Situação inválida.');
    }

    return [
        ':titulo' => $titulo,
        ':autor'  => $autor !== '' ? $autor : null,
        ':ano'    => $ano,
        ':status' => $status,
    ];
}

try {
    require __DIR__ . '/conexao.php';
} catch (PDOException $e) {
    error_log($e->getMessage());
    erro('Não foi possível conectar ao banco de dados.', 500);
}

$metodo = $_SERVER['REQUEST_METHOD'];
$caminho = trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$partes = explode('/', preg_replace('#^api/?#', '', $caminho));

$recurso = $partes[0] ?? '';
$id = isset($partes[1]) ? filter_var($partes[1], FILTER_VALIDATE_INT) : null;
$subrecurso = $partes[2] ?? null;
$subId = isset($partes[3]) ? filter_var($partes[3], FILTER_VALIDATE_INT) : null;

try {
    // GET /api/relatorio
    if ($recurso === 'relatorio' && $metodo === 'GET') {
        $totais = ['nao_lido' => 0, 'lendo' => 0, 'lido' => 0];
        foreach ($pdo->query('SELECT status, COUNT(*) AS total FROM livros GROUP BY status') as $linha) {
            $totais[$linha['status']] = (int) $linha['total'];
        }
        $media = $pdo->query("SELECT ROUND(AVG(nota), 1) FROM livros WHERE status = 'lido' AND nota IS NOT NULL")->fetchColumn();

        responder(['totais' => $totais, 'media' => $media !== null ? (float) $media : null]);
    }

    if ($recurso !== 'livros' || $id === false) {
        erro('Rota não encontrada.', 404);
    }

    // /api/livros
    if ($id === null) {
        if ($metodo === 'GET') {
            $livros = $pdo->query('SELECT * FROM livros ORDER BY criado_em DESC')->fetchAll();
            responder(array_map('formatarLivro', $livros));
        }

        if ($metodo === 'POST') {
            $stmt = $pdo->prepare(
                'INSERT INTO livros (titulo, autor, ano_publicacao, status)
                 VALUES (:titulo, :autor, :ano, :status) RETURNING id'
            );
            $stmt->execute(validarLivro(corpo()));
            responder(buscarLivro($pdo, $stmt->fetchColumn()), 201);
        }
    }

    // /api/livros/{id}
    if ($id && $subrecurso === null) {
        $livro = buscarLivro($pdo, $id);

        if ($metodo === 'GET') {
            $stmt = $pdo->prepare('SELECT id, texto, criado_em FROM resenhas WHERE livro_id = :id ORDER BY criado_em DESC');
            $stmt->execute([':id' => $id]);
            $livro['resenhas'] = $stmt->fetchAll();
            responder($livro);
        }

        if ($metodo === 'PUT') {
            $dados = validarLivro(corpo());
            $dados[':id'] = $id;
            $pdo->prepare(
                'UPDATE livros SET titulo = :titulo, autor = :autor, ano_publicacao = :ano, status = :status WHERE id = :id'
            )->execute($dados);
            responder(buscarLivro($pdo, $id));
        }

        if ($metodo === 'DELETE') {
            $pdo->prepare('DELETE FROM livros WHERE id = :id')->execute([':id' => $id]);
            responder(['ok' => true]);
        }
    }

    // PATCH /api/livros/{id}/status
    if ($id && $subrecurso === 'status' && $metodo === 'PATCH') {
        buscarLivro($pdo, $id);
        $status = corpo()['status'] ?? '';

        if (!in_array($status, STATUS, true)) {
            erro('Situação inválida.');
        }

        $pdo->prepare('UPDATE livros SET status = :status WHERE id = :id')->execute([':status' => $status, ':id' => $id]);
        responder(buscarLivro($pdo, $id));
    }

    // PUT /api/livros/{id}/avaliacao
    if ($id && $subrecurso === 'avaliacao' && $metodo === 'PUT') {
        $livro = buscarLivro($pdo, $id);
        $dados = corpo();
        $nota = filter_var($dados['nota'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 5]]);
        $texto = trim($dados['avaliacao'] ?? '');

        if ($livro['status'] !== 'lido') {
            erro('Só é possível avaliar livros marcados como "Lido".', 409);
        }
        if ($nota === false) {
            erro('Escolha uma nota de 0 a 5 estrelas.');
        }

        $pdo->prepare('UPDATE livros SET nota = :nota, avaliacao = :avaliacao WHERE id = :id')
            ->execute([':nota' => $nota, ':avaliacao' => $texto !== '' ? $texto : null, ':id' => $id]);
        responder(buscarLivro($pdo, $id));
    }

    // /api/livros/{id}/resenhas[/{resenhaId}]
    if ($id && $subrecurso === 'resenhas') {
        $livro = buscarLivro($pdo, $id);

        if ($livro['status'] !== 'lendo') {
            erro('Resenhas só podem ser alteradas enquanto o livro está como "Lendo".', 409);
        }

        if ($metodo === 'POST' && $subId === null) {
            $texto = str_replace("\r\n", "\n", trim(corpo()['texto'] ?? ''));

            if ($texto === '') {
                erro('A resenha não pode ficar em branco.');
            }
            if (mb_strlen($texto) > LIMITE_RESENHA) {
                erro('A resenha pode ter no máximo ' . LIMITE_RESENHA . ' caracteres.');
            }

            $stmt = $pdo->prepare('INSERT INTO resenhas (livro_id, texto) VALUES (:livro_id, :texto) RETURNING id, texto, criado_em');
            $stmt->execute([':livro_id' => $id, ':texto' => $texto]);
            responder($stmt->fetch(), 201);
        }

        if ($metodo === 'DELETE' && $subId) {
            $pdo->prepare('DELETE FROM resenhas WHERE id = :id AND livro_id = :livro_id')
                ->execute([':id' => $subId, ':livro_id' => $id]);
            responder(['ok' => true]);
        }
    }

    erro('Rota não encontrada.', 404);
} catch (PDOException $e) {
    error_log($e->getMessage());
    erro('Erro interno no banco de dados.', 500);
}
