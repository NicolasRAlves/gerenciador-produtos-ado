package br.com.senac.gerenciadorprodutos.repository;

import br.com.senac.gerenciadorprodutos.model.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
}