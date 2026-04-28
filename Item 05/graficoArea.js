async function mostraGrafico() {
  const ctx = document.getElementById("meuGrafico").getContext("2d");

  // 1. Pega TODOS os provedores selecionados no select multiple
  const select = document.querySelector("#provedores");
  const selecionados = Array.from(select.selectedOptions).map(
    (opt) => opt.value,
  );

  // 2. Busca os dados no servidor
  const resultado = await buscarDadosTecnologia(selecionados);

  // 3. Cria o Eixo X Mestre com todas as datas únicas
  const todasAsDatas = [
    ...new Set(resultado.flatMap((t) => t.historico.map((h) => h.data))),
  ].sort();

  // 4. Monta os datasets (Cada tecnologia é uma camada do gráfico)
  const datasets = resultado.map((item, index) => {
    const corBase = `hsl(${(index * 60) % 360}, 70%, 50%)`; // Cores variadas
    return {
      label: item.tecnologia,
      data: todasAsDatas.map((data) => {
        const reg = item.historico.find((h) => h.data === data);
        return reg ? reg.quantidade : 0;
      }),
      borderColor: corBase,
      backgroundColor: corBase.replace("hsl", "hsla").replace(")", ", 0.6)"), // Transparência para a área
      fill: true, // Preenche a área abaixo da linha
      tension: 0.1,
      pointRadius: 2,
    };
  });

  if (window.meuGraficoChart instanceof Chart) {
    window.meuGraficoChart.destroy();
  }

  // 5. Configura o Gráfico de Áreas Acumuladas
  window.meuGraficoChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: todasAsDatas.map((d) => d.split("-").reverse().join("/")),
      datasets: datasets,
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          stacked: true, // EMPILHA AS ÁREAS NO EIXO Y
          beginAtZero: true,
          title: { display: true, text: "Total de Assinantes" },
        },
        x: {
          stacked: true, // GARANTE O ALINHAMENTO DAS ÁREAS NO EIXO X
        },
      },
      plugins: {
        legend: { position: "right" }, // Coloca a legenda na direita para não poluir
      },
    },
  });
}

// Função de busca ajustada para múltiplos provedores
async function buscarDadosTecnologia(listaEmpresas) {
  const params = new URLSearchParams();
  if (listaEmpresas.length > 0 && listaEmpresas[0] !== "") {
    params.append("empresas", listaEmpresas.join(","));
  }

  const res = await fetch(
    "http://localhost:3000/clientes-por-tecnologia?" + params,
  );
  return await res.json();
}

async function carregaProvedoresNoDOM() {
  try {
    const resposta = fetch("http://localhost:3000/provedores")
      .then((res) => res.json())
      .catch((error) => {
        console.error("Erro ao buscar provedores:", error);
      });
    const provedores = await resposta;

    const select = document.querySelector("#provedores");

    for (let i = 0; i < provedores.length; i++) {
      let option = new Option(provedores[i], provedores[i]);
      select.add(option);
    }
  } catch (error) {
    console.error("Erro ao buscar provedores:", error);
  }
}

carregaProvedoresNoDOM();
