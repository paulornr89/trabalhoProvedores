async function mostraGrafico() {
  const ctx = document.getElementById("meuGrafico").getContext("2d");
  const provedor = document.querySelector("#provedores").value;
  const resultado = await clientesPorAno(provedor);

  const todosOsAnos = [
    ...new Set(resultado.flatMap((emp) => emp.historico.map((h) => h.data))),
  ].sort();

  const dataset = resultado.map((item, index) => {
    return {
      label: item.empresa,
      data: todosOsAnos.map((ano) => {
        const registro = item.historico.find((h) => h.data === ano);
        return registro ? registro.quantidade : 0;
      }),
      borderColor: `hsl(${(index * 137.5) % 360}, 70%, 50%)`, //gera cores aleatórias
      tension: 0.1,
      fill: false,
    };
  });

  if (window.meuGraficoChart instanceof Chart) {
    window.meuGraficoChart.destroy();
  }

  window.meuGraficoChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: todosOsAnos.map((data) => data.split("-").reverse().join("/")),
      datasets: dataset,
    },
    options: {
      plugins: {
        legend: {
          display: false,
          position: "top",
          labels: {
            boxWidth: 10,
            font: { size: 7 },
          },
        },
      },
    },
  });
}

async function clientesPorAno(provedor) {
  console.log("Provedor selecionado:", provedor);
  console.log(new URLSearchParams({ provedor }).toString());
  try {
    const resposta = fetch(
      "http://localhost:3000/clientes-por-ano?" +
        new URLSearchParams({ empresa: provedor }),
    )
      .then((res) => res.json())
      .catch((error) => {
        console.error("Erro ao buscar clientes por ano:", error);
      });
    const resultado = await resposta;

    return resultado;
  } catch (error) {
    console.error("Erro ao buscar os clientes por ano:", error);
  }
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
