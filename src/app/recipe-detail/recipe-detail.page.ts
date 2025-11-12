// src/app/recipe-detail/recipe-detail.page.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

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
  selector: 'app-recipe-detail',
  templateUrl: './recipe-detail.page.html',
  styleUrls: ['./recipe-detail.page.scss'],
  standalone: false
})
export class RecipeDetailPage implements OnInit {

  receita: ReceitaExibida | undefined;
  private apiUrl = "https://api-receitas-pi.vercel.app/receitas/todas?page=1&limit=20"; // URL completa

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.carregarDetalhes();
  }
  
  async carregarDetalhes() {
    // 1. Pega o ID (nome formatado) da URL
    const receitaIdFormatado = this.route.snapshot.paramMap.get('id');
    
    if (!receitaIdFormatado) {
        console.error('ID da receita não encontrado na URL.');
        return;
    }

    try {
        // 2. Faz a requisição para obter a lista completa
        const response = await fetch(this.apiUrl);
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data && data.items && Array.isArray(data.items)) {
            
            // 3. Busca na lista o item que corresponde ao ID formatado
            const receitaEncontrada = data.items.find((item: ReceitaItem) => 
                item.receita.toLowerCase().replace(/ /g, '-') === receitaIdFormatado
            );

            if (receitaEncontrada) {
                // 4. Mapeia e define os detalhes da receita
                this.receita = {
                    nome: receitaEncontrada.receita,
                    imagemUrl: receitaEncontrada.link_imagem,
                    ingredientes: this.formatarLista(receitaEncontrada.ingredientes),
                    preparo: this.formatarLista(receitaEncontrada.modo_preparo)
                };
            } else {
                console.warn('Receita não encontrada na API.');
            }
        }
    } catch (error) {
        console.error('Falha ao carregar detalhes da receita:', error);
    }
  }

    /**
     * Função auxiliar para formatar a string de ingredientes/preparo em lista HTML.
     * @param texto String com itens separados por ponto e vírgula ou ponto.
     * @returns String formatada com quebras de linha (\n) para uso no HTML.
     */
    private formatarLista(texto: string): string {
        // Tenta substituir pontos e vírgulas (ou apenas pontos) por nova linha para facilitar o *ngFor no HTML
        return texto.replace(/; /g, '\n').replace(/\. /g, '\n').trim();
    }
}