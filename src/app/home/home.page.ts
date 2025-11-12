// src/app/home/home.page.ts

import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

interface ReceitaItem {
  receita: string;
  link_imagem: string;
  ingredientes: string;
  modo_preparo: string;
}

interface ReceitaExibida {
  nome: string;
  imagemUrl: string;
  ingredientes: string; 
  preparo: string; 
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false
  // Removido 'standalone: false' pois não é padrão e pode causar confusão
})
export class HomePage implements OnInit {

  // 1. Array exibido no HTML (filtrado).
  receitas: ReceitaExibida[] = []; 
  
  // 2. Array completo (imutável) para ser a base da busca.
  private todasReceitas: ReceitaExibida[] = [];
  
  // URL da API
  private apiUrl = "https://api-receitas-pi.vercel.app/receitas/todas?page=1&limit=20";

  constructor(private router: Router, private route: ActivatedRoute) {}
  
  ngOnInit() {
    this.carregarReceitas();
  }

  /**
   * Carrega os dados da API e preenche os arrays 'todasReceitas' e 'receitas'.
   */
  async carregarReceitas() {
    try {
      const response = await fetch(this.apiUrl);
      
      if (!response.ok) {
        throw new Error(`Erro HTTP! Status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data && data.items && Array.isArray(data.items)) {
        
        const mappedRecipes: ReceitaExibida[] = data.items.map((item: ReceitaItem) => ({
          nome: item.receita, 
          imagemUrl: item.link_imagem, 
          ingredientes: item.ingredientes,
          preparo: item.modo_preparo
        }));

        // Preenche as duas listas: a completa (base) e a de exibição inicial
        this.todasReceitas = mappedRecipes;
        this.receitas = mappedRecipes; 
        
        console.log('Receitas carregadas e mapeadas:', this.todasReceitas);

      } else {
        console.error('Estrutura de dados da API inválida:', data);
      }

    } catch (error) {
      console.error('Falha ao carregar receitas:', error);
    }
  }

  /**
   * Filtra a lista de receitas com base no termo digitado na barra de pesquisa.
   * @param event Evento de mudança da ion-searchbar.
   */
  handleSearch(event: any) {
    const termoBusca = event.target.value.toLowerCase();
    
    // Se o termo de busca estiver vazio, exibe todas as receitas originais
    if (!termoBusca) {
      this.receitas = this.todasReceitas;
      return;
    }

    // Filtra a lista completa (todasReceitas) e atualiza a lista exibida (receitas)
    this.receitas = this.todasReceitas.filter(receita => {
      return receita.nome.toLowerCase().includes(termoBusca);
    });
  }

// 🟢 Novo método para navegar para a página de detalhes
  verDetalhes(receitaNome: string) {
    // 1. Você pode usar o NOME como ID (para simplificar)
    const id = receitaNome.toLowerCase().replace(/ /g, '-'); 
    
    // Exibe no console para depuração (verifique F12!)
    console.log('Navegando para:', '/detalhe', id);

    // 2. Navega para a rota configurada
    this.router.navigate(['./detalhe', id], { relativeTo: this.route });
  }

    
}