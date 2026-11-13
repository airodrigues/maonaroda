<script lang="ts">
  // Busca da home e da 404: combobox com lista de sugestões (padrão ARIA 1.2).
  // O índice (/busca.json) só é baixado quando a pessoa usa o campo.
  import { onMount } from 'svelte';
  import { buscar, type ItemBusca } from '../../lib/busca';
  import { ICONES } from '../ui/icones';

  interface Props {
    id: string;
    /** Sugeridas quando a busca não encontra nada. */
    destaques: ItemBusca[];
  }

  let { id, destaques }: Props = $props();

  // O que foi digitado antes de o JavaScript carregar não se perde.
  const digitadoAntes =
    typeof document === 'undefined' ? '' : ((document.getElementById(id) as HTMLInputElement | null)?.value ?? '');

  let texto = $state(digitadoAntes);
  let itens = $state<ItemBusca[] | null>(null);
  let aberta = $state(false);
  let ativo = $state(-1);
  let carregando: Promise<void> | null = null;

  const idLista = `${id}-lista`;
  const encontrados = $derived(itens ? buscar(texto, itens) : []);
  const semResultado = $derived(itens !== null && texto.trim() !== '' && encontrados.length === 0);
  const opcoes = $derived(semResultado ? destaques : encontrados);
  const mostrar = $derived(aberta && texto.trim() !== '' && itens !== null);
  const aviso = $derived(
    !mostrar ? '' : semResultado ? 'Nada encontrado.' : `${encontrados.length} ${encontrados.length === 1 ? 'resultado' : 'resultados'}.`,
  );

  function carregar() {
    carregando ??= fetch('/busca.json')
      .then((r) => r.json() as Promise<ItemBusca[]>)
      .then((dados) => {
        itens = dados;
      })
      .catch(() => {
        carregando = null;
      });
  }

  onMount(() => {
    if (texto) {
      aberta = true;
      carregar();
    }
  });

  function aoDigitar(evento: Event & { currentTarget: HTMLInputElement }) {
    texto = evento.currentTarget.value;
    aberta = true;
    ativo = -1;
    carregar();
  }

  function ir(item: ItemBusca | undefined) {
    if (item) location.href = item.url;
  }

  function aoTeclar(evento: KeyboardEvent) {
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      if (opcoes.length === 0) return;
      evento.preventDefault();
      aberta = true;
      const passo = evento.key === 'ArrowDown' ? 1 : -1;
      ativo = (ativo + passo + opcoes.length) % opcoes.length;
    } else if (evento.key === 'Enter') {
      evento.preventDefault();
      ir(opcoes[ativo] ?? (semResultado ? undefined : opcoes[0]));
    } else if (evento.key === 'Escape') {
      aberta = false;
      ativo = -1;
    }
  }
</script>

<!-- Sempre sobre a faixa amarela: .sobre-cor mantém texto e contorno pretos no tema escuro. -->
<div class="sobre-cor relative">
  <label for={id} class="mb-2 block text-lg font-bold">O que você precisa calcular?</label>
  <div
    class="flex min-h-14 items-center gap-2 rounded-campo border-2 border-tinta bg-papel px-3 text-tinta shadow-dura focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-tinta"
  >
    {@html ICONES.busca}
    <input
      {id}
      type="search"
      role="combobox"
      autocomplete="off"
      spellcheck="false"
      placeholder="Ex.: rescisão, 13º, férias"
      aria-autocomplete="list"
      aria-expanded={mostrar}
      aria-controls={idLista}
      aria-activedescendant={mostrar && ativo >= 0 ? `${id}-opcao-${ativo}` : undefined}
      value={texto}
      oninput={aoDigitar}
      onfocus={carregar}
      onkeydown={aoTeclar}
      onblur={() => setTimeout(() => (aberta = false), 150)}
      class="min-h-12 w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-suave [&::-webkit-search-cancel-button]:appearance-none"
    />
  </div>

  <p class="sr-only" role="status">{aviso}</p>

  <div
    class="absolute inset-x-0 top-full z-20 mt-2 rounded-campo border-2 border-tinta bg-papel p-2 text-tinta shadow-dura"
    hidden={!mostrar}
  >
    {#if semResultado}
      <p class="px-2 py-1 text-sm font-semibold">Nada encontrado. Veja as mais usadas:</p>
    {/if}
    <ul id={idLista} role="listbox" aria-label="Ferramentas encontradas" class="grid gap-1">
      {#each opcoes as item, i (item.url)}
        <li
          id="{id}-opcao-{i}"
          role="option"
          aria-selected={i === ativo}
          class="flex min-h-11 cursor-pointer flex-col justify-center rounded-lg px-3 py-2 hover:bg-marca/40"
          class:bg-marca={i === ativo}
          onmousedown={(e) => e.preventDefault()}
          onclick={() => ir(item)}
        >
          <span class="font-bold">{item.titulo}</span>
          <span class="text-sm text-suave">{item.descricao}</span>
        </li>
      {/each}
    </ul>
  </div>
</div>
