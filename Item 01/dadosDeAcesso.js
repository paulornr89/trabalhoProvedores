// Crie um arquivo para visualizar os dados de acessos em Pelotas para uma data selecionada entre as disponíveis no sistema.
incluiDatasNoDOM();

async function incluiDatasNoDOM() {
  try {
    const resposta = fetch("http://localhost:3000/datas-mensuracao")
      .then((res) => res.json())
      .catch((error) => {
        console.error("Erro ao buscar as datas de mensuração:", error);
      });
    const datas = await resposta;

    const select = document.querySelector("#data");

    for (let i = 0; i < datas.length; i++) {
      let option = new Option(
        datas[i].split("-").reverse().join("/"),
        datas[i],
      );
      select.add(option);
    }
  } catch (error) {
    console.error("Erro ao buscar as datas de mensuração:", error);
  }
}

async function buscarDados() {
  const dataSelecionada = document.querySelector("#data").value;

  if (dataSelecionada != "") {
    const resposta = fetch(
      `http://localhost:3000/consulta-por-data/${dataSelecionada}`,
    )
      .then((res) => res.json())
      .catch((error) => {
        console.error("Erro ao buscar os dados de acesso:", error);
      });
    const dados = await resposta;
    const resultado = document.querySelector("#resultado");
    let tabela = "<h3>Dados de Acesso:</h3>";
    tabela += `
      <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif;">
        <thead>
          <tr style="background-color: #eeeeee;">
            <th style="border: 1px solid black; padding: 8px;">Grupo</th>
            <th style="border: 1px solid black; padding: 8px;">Empresa</th>
            <th style="border: 1px solid black; padding: 8px;">CNPJ</th>
            <th style="border: 1px solid black; padding: 8px;">Porte</th>
            <th style="border: 1px solid black; padding: 8px;">Faixa</th>
            <th style="border: 1px solid black; padding: 8px;">Velocidade</th>
            <th style="border: 1px solid black; padding: 8px;">Tecnologia</th>
            <th style="border: 1px solid black; padding: 8px;">Meio</th>
            <th style="border: 1px solid black; padding: 8px;">Pessoa</th>
            <th style="border: 1px solid black; padding: 8px;">Produto</th>
            <th style="border: 1px solid black; padding: 8px;">QTD</th>
            <th style="border: 1px solid black; padding: 8px;">Mensuração</th>
          </tr>
        </thead>
        <tbody>
    `;

    dados.forEach((dado) => {
      tabela += "<tr>";
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.grupo}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.empresa}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.cnpj}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.porte}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.faixa}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.velocidade}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.tecnologia}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.meio}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.tpessoa}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.tproduto}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.qt}</td>`;
      tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.mensuracao}</td>`;
      tabela += "</tr>";
    });

    resultado.innerHTML = tabela;
  }
}
