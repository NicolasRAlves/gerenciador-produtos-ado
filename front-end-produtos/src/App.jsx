import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [listaProdutos, setListaProdutos] = useState([]);
  const [telaAtual, setTelaAtual] = useState('lista');
  const [aviso, setAviso] = useState({ texto: '', tipo: '' });
  
  const [dadosProduto, setDadosProduto] = useState({
    id: null,
    nome: '',
    fabricante: '',
    preco: '',
    quantidade: '',
    descricao: ''
  });

  const [produtoExclusao, setProdutoExclusao] = useState(null);

  const URL_API = 'http://localhost:8080/api/produtos';

  useEffect(() => {
    buscarProdutos();
  }, []);

  const buscarProdutos = async () => {
    try {
      const resposta = await axios.get(URL_API);
      setListaProdutos(resposta.data);
    } catch (erro) {
      setAviso({ texto: 'Não foi possível conectar ao servidor.', tipo: 'danger' });
    }
  };

  const abrirFormularioNovo = () => {
    setDadosProduto({ id: null, nome: '', fabricante: '', preco: '', quantidade: '', descricao: '' });
    setAviso({ texto: '', tipo: '' });
    setTelaAtual('formulario');
  };

  const abrirFormularioEditar = (produto) => {
    setDadosProduto(produto);
    setAviso({ texto: '', tipo: '' });
    setTelaAtual('formulario');
  };

  const salvarProduto = async (e) => {
    e.preventDefault();

    if (!dadosProduto.nome.trim() || !dadosProduto.fabricante.trim()) {
      setAviso({ texto: 'Por favor, preencha o Nome e o Fabricante.', tipo: 'warning' });
      return;
    }

    const precoNum = parseFloat(dadosProduto.preco);
    if (!precoNum || precoNum <= 0) {
      setAviso({ texto: 'O preço deve ser maior que zero.', tipo: 'warning' });
      return;
    }

    const qtdNum = Number(dadosProduto.quantidade);
    if (!Number.isInteger(qtdNum) || qtdNum <= 0) {
      setAviso({ texto: 'A quantidade deve ser um número inteiro positivo.', tipo: 'warning' });
      return;
    }

    if (!dadosProduto.descricao || dadosProduto.descricao.trim().length < 10) {
      setAviso({ texto: 'A descrição deve ter no mínimo 10 caracteres.', tipo: 'warning' });
      return;
    }

    try {
      if (dadosProduto.id) {
        await axios.put(`${URL_API}/${dadosProduto.id}`, dadosProduto);
        setAviso({ texto: 'Produto atualizado com sucesso!', tipo: 'success' });
      } else {
        await axios.post(URL_API, dadosProduto);
        setAviso({ texto: 'Produto cadastrado com sucesso!', tipo: 'success' });
      }
      
      await buscarProdutos();
      setTimeout(() => {
        setTelaAtual('lista');
        setAviso({ texto: '', tipo: '' });
      }, 1500); 

    } catch (erro) {
      setAviso({ texto: 'Erro ao salvar. Verifique a API.', tipo: 'danger' });
    }
  };

  const abrirModalExclusao = (produto) => {
    setProdutoExclusao(produto);
  };

  const confirmarExclusao = async () => {
    if (!produtoExclusao) return;
    try {
      await axios.delete(`${URL_API}/${produtoExclusao.id}`);
      setAviso({ texto: `Produto ID ${produtoExclusao.id} removido.`, tipo: 'success' });
      setProdutoExclusao(null);
      buscarProdutos();
      setTimeout(() => setAviso({ texto: '', tipo: '' }), 3000);
    } catch (erro) {
      setAviso({ texto: 'Erro ao excluir.', tipo: 'danger' });
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa', paddingBottom: '100px' }}>
      
      <div className="container py-5">
        
        <div className="card border-0 shadow mb-5 rounded-4 overflow-hidden">
          <div className="card-body p-5 text-center text-white" 
               style={{ background: 'linear-gradient(to right, #0f9b0f, #005c4b)' }}>
            <h1 className="fw-bold mb-2">Controle de Estoque</h1>
           
          </div>
        </div>

        {aviso.texto && (
          <div className={`alert alert-${aviso.tipo} alert-dismissible fade show shadow-sm border-0 mb-4 rounded-3`} role="alert">
            <strong>{aviso.tipo === 'success' ? 'Sucesso!' : 'Atenção:'}</strong> {aviso.texto}
            <button type="button" className="btn-close" onClick={() => setAviso({ texto: '', tipo: '' })}></button>
          </div>
        )}

        {telaAtual === 'lista' && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="text-secondary fw-bold m-0">Produtos Disponíveis</h3>
              <button 
                className="btn btn-success btn-lg px-4 shadow-sm rounded-pill" 
                onClick={abrirFormularioNovo}
              >
                + Novo Produto
              </button>
            </div>

            <div className="row g-4">
              {listaProdutos.map((produto) => (
                <div key={produto.id} className="col-12 col-md-6 col-lg-4">
                  <div className="card h-100 border-0 shadow-sm rounded-4" style={{ transition: 'transform 0.2s' }}>
                    <div className="card-body p-4 d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h5 className="card-title fw-bold text-dark mb-0">{produto.nome}</h5>
                        {produto.quantidade <= 3 && (
                          <span className="badge bg-warning text-dark">Baixo Estoque</span>
                        )}
                      </div>
                      <h6 className="text-uppercase text-success fw-bold small mb-3">{produto.fabricante}</h6>
                      
                      <div className="bg-light p-3 rounded-3 mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <small className="text-muted d-block text-uppercase" style={{ fontSize: '0.7rem' }}>Valor</small>
                                <span className="fw-bold fs-5">R$ {Number(produto.preco).toFixed(2)}</span>
                            </div>
                            <div className="text-end border-start ps-3">
                                <small className="text-muted d-block text-uppercase" style={{ fontSize: '0.7rem' }}>Qtd.</small>
                                <span className="fw-bold fs-5">{produto.quantidade}</span>
                            </div>
                        </div>
                      </div>
                      
                      <p className="text-secondary small flex-grow-1">{produto.descricao}</p>

                      <div className="d-flex gap-2 mt-3 pt-3 border-top">
                        <button className="btn btn-outline-primary btn-sm flex-grow-1 rounded-3" onClick={() => abrirFormularioEditar(produto)}>
                          Editar
                        </button>
                        <button className="btn btn-outline-danger btn-sm flex-grow-1 rounded-3" onClick={() => abrirModalExclusao(produto)}>
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {listaProdutos.length === 0 && (
                 <div className="col-12">
                   <div className="alert alert-light text-center p-5 shadow-sm rounded-4 border-0">
                      <h4 className="fw-light text-muted">Nenhum produto encontrado</h4>
                      <p className="text-muted small">Cadastre o primeiro item para começar.</p>
                   </div>
                 </div>
              )}
            </div>
          </>
        )}

        {telaAtual === 'formulario' && (
          <div className="row justify-content-center">
            <div className="col-lg-8">
                <div className="card border-0 shadow rounded-4 overflow-hidden">
                    <div className="card-header bg-white border-bottom pt-4 px-4">
                    <h4 className="fw-bold text-success">
                        {dadosProduto.id ? 'Editar Produto' : 'Cadastrar Produto'}
                    </h4>
                    </div>
                    <div className="card-body p-4">
                    <form onSubmit={salvarProduto}>
                        <div className="row g-3">
                        <div className="col-md-8">
                            <label className="form-label fw-bold small text-secondary">Nome</label>
                            <input type="text" className="form-control bg-light border-0" 
                            value={dadosProduto.nome} onChange={e => setDadosProduto({...dadosProduto, nome: e.target.value})} />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-bold small text-secondary">Fabricante</label>
                            <input type="text" className="form-control bg-light border-0" 
                            value={dadosProduto.fabricante} onChange={e => setDadosProduto({...dadosProduto, fabricante: e.target.value})} />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-bold small text-secondary">Preço (R$)</label>
                            <input type="number" step="0.01" className="form-control bg-light border-0" 
                            value={dadosProduto.preco} onChange={e => setDadosProduto({...dadosProduto, preco: e.target.value})} />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-bold small text-secondary">Quantidade</label>
                            <input type="number" className="form-control bg-light border-0" 
                            value={dadosProduto.quantidade} onChange={e => setDadosProduto({...dadosProduto, quantidade: e.target.value})} />
                        </div>
                        <div className="col-12">
                            <label className="form-label fw-bold small text-secondary">Descrição</label>
                            <textarea className="form-control bg-light border-0" rows="4" 
                            value={dadosProduto.descricao} onChange={e => setDadosProduto({...dadosProduto, descricao: e.target.value})}></textarea>
                        </div>
                        </div>
                        <div className="d-flex justify-content-end gap-2 mt-4">
                        <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setTelaAtual('lista')}>Cancelar</button>
                        <button type="submit" className="btn btn-success rounded-pill px-5">Salvar</button>
                        </div>
                    </form>
                    </div>
                </div>
            </div>
          </div>
        )}

      </div>

      <footer style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        width: '100%',
        backgroundColor: '#1b4d3e',
        color: '#fff',
        padding: '15px 0',
        textAlign: 'center',
        boxShadow: '0 -4px 10px rgba(0,0,0,0.1)',
        zIndex: 1000
      }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-12">
              <p className="mb-0 fw-bold" style={{ fontSize: '1rem' }}>
                Nicolas Rodrigues / Gabriel Carreiro
              </p>
              <p className="mb-0 opacity-75" style={{ fontSize: '0.85rem' }}>
                Turma 4B Noturno &bull; 2025
              </p>
            </div>
          </div>
        </div>
      </footer>

      {produtoExclusao && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow rounded-4 p-3">
              <div className="modal-body text-center">
                <h5 className="fw-bold mb-3">Excluir Item?</h5>
                
                <div className="alert alert-danger py-2 mb-3">
                   <strong>ID: {produtoExclusao.id}</strong><br/>
                   {produtoExclusao.nome}
                </div>

                <p className="text-muted small mb-4">Essa ação não poderá ser desfeita.</p>
                
                <div className="d-flex gap-2 justify-content-center">
                  <button className="btn btn-light flex-grow-1 rounded-3" onClick={() => setProdutoExclusao(null)}>Cancelar</button>
                  <button className="btn btn-danger flex-grow-1 rounded-3" onClick={confirmarExclusao}>Sim, Excluir</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;