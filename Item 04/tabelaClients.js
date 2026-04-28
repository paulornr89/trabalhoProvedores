async function buscarDados() {
  const velocidadeMaxima = document.querySelector("#velocidadeMaxima").value;
  const velocidadeMinima = document.querySelector("#velocidadeMinima").value;

  const resposta = fetch(
    `http://localhost:3000/pequenoVersusGrande?${new URLSearchParams({ velMax: velocidadeMaxima, velMin: velocidadeMinima })}`,
  )
    .then((res) => res.json())
    .catch((error) => {
      console.error("Erro ao buscar os dados de acesso:", error);
    });
  const dados = await resposta;
  const resultado = document.querySelector("#resultado");

  let tabela = "<h3>Comparação:</h3>";
  tabela += `
    <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif;">
    <thead>
        <tr style="background-color: #eeeeee;">
        <th style="border: 1px solid black; padding: 8px;">Ano</th>
        <th style="border: 1px solid black; padding: 8px;">Grande Porte</th>
        <th style="border: 1px solid black; padding: 8px;">Pequeno Porte</th>
        </tr>
    </thead>
    <tbody>
`;

  dados.forEach((dado) => {
    tabela += "<tr>";
    tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.ano}</td>`;
    tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.porGrandPorte.toFixed(2)}</td>`;
    tabela += `<td style="border: 1px solid black; padding: 8px;">${dado.porPeqPorte.toFixed(2)}</td>`;
    tabela += "</tr>";
  });

  resultado.innerHTML = tabela;
}
