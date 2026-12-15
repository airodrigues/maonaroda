<script lang="ts">
  import Numero from './Numero.svelte';
  import Campo from '../mei/Campo.svelte';
  import { compras } from '../../lib/financas/cotidiano';
  import { inteiro, dinheiro, real } from '../../lib/financas/numeros';
  import { proporcional } from '../../lib/calc/dinheiro';
  let adultos = $state('6'),
    criancas = $state('2'),
    duracao = $state('4'),
    bebem = $state('0');
  const itensIniciais: [string, string, number, number][] = [
    ['Carne bovina', 'g', 200, 500],
    ['Frango', 'g', 100, 500],
    ['Linguiça', 'g', 100, 500],
    ['Pão de alho', 'un.', 1, 5],
    ['Farofa', 'g', 60, 250],
    ['Água', 'ml', 500, 1500],
    ['Refrigerante', 'ml', 600, 2000],
    ['Cerveja', 'ml', 1050, 350],
    ['Carvão', 'g', 500, 3000],
    ['Gelo', 'g', 500, 2000],
  ];
  let lista = $state(
    itensIniciais.map(([nome, unidade, porcao, pacote]) => ({
      nome,
      unidade,
      porcao: String(porcao),
      pacote: String(pacote),
      preco: '',
      ativo: true,
    })),
  );
  const a = $derived(inteiro(adultos, 1000)),
    c = $derived(inteiro(criancas, 1000)),
    h = $derived(inteiro(duracao, 24, 1)),
    bebedores = $derived(inteiro(bebem || '0', a));
  const pedidos = $derived(
    lista
      .filter((i) => i.ativo)
      .map((i) => {
        const pessoas = i.nome === 'Cerveja' ? bebedores : a + c / 2;
        const preco = dinheiro(i.preco),
          pacote = inteiro(i.pacote, 100000, 1),
          porcao = inteiro(i.porcao, 10000, 1);
        const conta = compras(pessoas, porcao, h / 4, pacote, preco);
        return { ...conta, ...i, parcial: !i.preco.trim(), comprar: conta.pacotes * pacote };
      }),
  );
  const valido = $derived(
    a + c > 0 &&
      Number.isFinite(bebedores + h) &&
      pedidos.every((i) => Number.isSafeInteger(i.total) && i.total >= 0 && Number.isFinite(i.comprar)),
  );
  const selecionados = $derived(pedidos.filter((p) => p.pacotes > 0));
  const total = $derived(selecionados.reduce((s, i) => s + i.total, 0));
  const parcial = $derived(selecionados.some((i) => i.parcial));
  const mensagem = $derived(
    [
      'Churrasco para ' + (a + c) + ' pessoas',
      ...selecionados.map((i) => i.nome + ' — ' + i.pacotes + ' × ' + i.pacote + ' ' + i.unidade),
      (parcial ? 'Subtotal ' : 'Total ') + real(total),
    ].join('\n'),
  );
</script>

<div class="campos-mei">
  <div class="meses">
    <Numero rotulo="Adultos" inteiro bind:valor={adultos} /><Numero
      rotulo="Crianças"
      inteiro
      bind:valor={criancas}
    />
    <Numero rotulo="Duração (horas)" inteiro bind:valor={duracao} /><Numero
      rotulo="Adultos que bebem cerveja"
      inteiro
      bind:valor={bebem}
    />
  </div>
  <small>
    Estimativas para 4 horas por adulto. Crianças contam meia porção, sem cerveja. As quantidades variam com a
    duração.
  </small>
  {#each lista as i}
    <details>
      <summary>{i.nome} · {i.ativo ? i.porcao + ' ' + i.unidade : 'Fora da lista'}</summary>
      <label class="marcar">
        <input type="checkbox" bind:checked={i.ativo} />Incluir {i.nome.toLowerCase()}
      </label>
      {#if i.ativo}
        <div class="meses">
          <Numero rotulo={'Porção (' + i.unidade + ')'} inteiro bind:valor={i.porcao} /><Numero
            rotulo={'Embalagem (' + i.unidade + ')'}
            inteiro
            bind:valor={i.pacote}
          />
        </div>
        <Campo tipo="moeda" rotulo="Preço por embalagem (R$)" dica="Opcional" bind:valor={i.preco} />
      {/if}
    </details>
  {/each}
</div>
<div class="resumo-mei" aria-live="polite">
  <h2>Lista de compras</h2>
  {#if valido && selecionados.length && Number.isSafeInteger(total)}
    {#each selecionados as i}<p>
        <span>{i.nome}<br /><small>Estimativa de {i.quantidade} {i.unidade}</small></span><b>
          {i.pacotes} × {i.pacote}
          {i.unidade}{#if !i.parcial}<br />{real(i.total)}{/if}
        </b>
      </p>{/each}
    <p>{parcial ? 'Subtotal informado' : 'Total'}<b>{real(total)}</b></p>
    <p>Por pessoa <b>{real(proporcional(total, 1, a + c))}</b></p>
    {#if parcial}<small>Abra os itens para informar os preços e calcular o total completo.</small>{/if}
    <a
      class="botao"
      rel="noreferrer"
      target="_blank"
      href={'https://wa.me/?text=' + encodeURIComponent(mensagem)}
    >
      Compartilhar no WhatsApp
    </a>
  {:else}Confira o grupo, os itens e a duração de 1 a 24 horas. Use porções e embalagens positivas e limite a
    cerveja aos adultos.{/if}
</div>
