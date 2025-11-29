package br.com.senac.gerenciadorprodutos.controller;

import br.com.senac.gerenciadorprodutos.model.Produto;
import br.com.senac.gerenciadorprodutos.repository.ProdutoRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/produtos")
@CrossOrigin(origins = "*") // Permite que o React (em outra porta) acesse a API
public class ProdutoController {

    @Autowired
    private ProdutoRepository repository;

    // 1. Listar todos
    @GetMapping
    public List<Produto> listarTodos() {
        return repository.findAll();
    }

    // 2. Buscar por ID (para editar)
    @GetMapping("/{id}")
    public ResponseEntity<Produto> buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 3. Cadastrar
    @PostMapping
    public Produto cadastrar(@RequestBody @Valid Produto produto) {
        produto.setId(null); // Garante criação de novo registro
        return repository.save(produto);
    }

    // 4. Alterar
    @PutMapping("/{id}")
    public ResponseEntity<Produto> alterar(@PathVariable Long id, @RequestBody @Valid Produto produtoAtualizado) {
        return repository.findById(id)
                .map(produto -> {
                    produto.setNome(produtoAtualizado.getNome());
                    produto.setFabricante(produtoAtualizado.getFabricante());
                    produto.setPreco(produtoAtualizado.getPreco());
                    produto.setQuantidade(produtoAtualizado.getQuantidade());
                    produto.setDescricao(produtoAtualizado.getDescricao());
                    return ResponseEntity.ok(repository.save(produto));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 5. Excluir
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}