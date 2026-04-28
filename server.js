import express from "express";
import { MongoClient } from "mongodb";
import cors from "cors";

const conexaoMongo = "mongodb://localhost:27017";
const app = express();
app.use(cors());

const mongo = new MongoClient(conexaoMongo);

app.get("/online", (req, res) => {
  res.json({ status: "ativo" });
});

app.get("/datas-mensuracao", async (req, res) => {
  await mongo.connect();
  const db = mongo.db("provedores");

  const colecao = db.collection("provedores");
  const resultadoConsulta = await colecao.distinct("mensuracao");

  res.json(resultadoConsulta).status(200);
});

app.listen(3000, () => {
  console.log("Servidor ativo e conectado na porta 3000!");
});

app.get("/consulta-por-data/:data", async (req, res) => {
  const data = req.params.data;

  await mongo.connect();
  const db = mongo.db("provedores");

  const colecao = db.collection("provedores");
  const resultadoConsulta = await colecao.find({ mensuracao: data }).toArray();
  console.log(resultadoConsulta);
  res.json(resultadoConsulta).status(200);
});

app.get("/numeroDeAssinantesPorProvedor/:provedor", async (req, res) => {
  const provedor = req.params.data;

  await mongo.connect();
  const db = mongo.db("provedores");

  const colecao = db.collection("provedores");

  const filtroProvedor = colecao.aggregate({ $match: { empresa: provedor } });

  console.log(filtroProvedor);
});

app.get("/provedores", async (req, res) => {
  console.log("chamou provedores");
  await mongo.connect();
  const db = mongo.db("provedores");

  const colecao = db.collection("provedores");
  const resultadoConsulta = await colecao.distinct("empresa", {
    empresa: { $ne: null },
  });

  res.json(resultadoConsulta).status(200);
});

app.get("/clientes-por-ano/", async (req, res) => {
  const { empresa } = req.query;

  const filtroMatch = { mensuracao: { $ne: null } };

  if (empresa && empresa !== "") {
    filtroMatch.empresa = empresa;
  } else {
    filtroMatch.empresa = { $ne: null };
  }

  await mongo.connect();
  const db = mongo.db("provedores");
  const colecao = db.collection("provedores");

  const resultadoConsulta = await colecao
    .aggregate([
      { $match: filtroMatch },
      {
        $group: {
          _id: {
            empresa: "$empresa",
            data: "$mensuracao",
          },
          quantidade: { $sum: "$qt" },
        },
      },
      { $sort: { "_id.data": 1 } },
      {
        $group: {
          _id: "$_id.empresa",
          historico: {
            $push: {
              data: "$_id.data",
              quantidade: "$quantidade",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          empresa: "$_id",
          historico: 1,
        },
      },
      { $sort: { empresa: 1 } },
    ])
    .toArray();

  res.json(resultadoConsulta);
});

app.get("/pequenoVersusGrande", async (req, res) => {
  const velocidadeMaxima = req.query.velMax;
  const velocidadeMinima = req.query.velMin;
  console.log("Recebendo parâmetros de velocidade:");
  console.log("Velocidade Máxima:", velocidadeMaxima);
  console.log("Velocidade Mínima:", velocidadeMinima);

  await mongo.connect();
  const db = mongo.db("provedores");
  const colecao = db.collection("provedores");
  const filtroVelocidade = {
    $gte: parseInt(velocidadeMinima) || 0,
    $lte: parseInt(velocidadeMaxima) || 999999,
  };

  console.log("Filtro de velocidade aplicado:", filtroVelocidade);

  const resultadoConsulta = await colecao
    .aggregate([
      {
        $match: {
          porte: { $in: [2, 3] },
          velocidade: filtroVelocidade,
        },
      },
      {
        $group: {
          _id: "$mensuracao",
          clientesGrandePorte: {
            $sum: {
              $cond: [{ $eq: ["$porte", 2] }, "$qt", 0],
            },
          },
          clientesPequenoPorte: {
            $sum: {
              $cond: [{ $eq: ["$porte", 3] }, "$qt", 0],
            },
          },
          total: { $sum: "$qt" },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          ano: "$_id",
          porGrandPorte: {
            $multiply: [
              {
                $divide: ["$clientesGrandePorte", "$total"],
              },
              100,
            ],
          },
          porPeqPorte: {
            $multiply: [
              {
                $divide: ["$clientesPequenoPorte", "$total"],
              },
              100,
            ],
          },
        },
      },
    ])
    .toArray();
  res.json(resultadoConsulta).status(200);
});

app.get("/clientes-por-tecnologia", async (req, res) => {
  const { empresas } = req.query;

  const empresasArray = empresas ? empresas.split(",") : [];

  const filtroMatch = { mensuracao: { $ne: null } };

  if (empresasArray.length > 0 && empresasArray[0] !== "") {
    filtroMatch.empresa = { $in: empresasArray };
  }

  await mongo.connect();
  const db = mongo.db("provedores");
  const colecao = db.collection("provedores");

  const resultado = await colecao
    .aggregate([
      { $match: filtroMatch },
      {
        $group: {
          _id: { tecnologia: "$tecnologia", data: "$mensuracao" },
          quantidade: { $sum: "$qt" },
        },
      },
      { $sort: { "_id.data": 1 } },
      {
        $group: {
          _id: "$_id.tecnologia",
          historico: {
            $push: { data: "$_id.data", quantidade: "$quantidade" },
          },
        },
      },
      {
        $project: {
          _id: 0,
          tecnologia: "$_id",
          historico: 1,
        },
      },
      { $sort: { tecnologia: 1 } },
    ])
    .toArray();

  res.json(resultado);
});

/**
 * 2. Há um erro nos registros de 2010 todos os documentos com mais de 20 clientes estão com 1 cliente a menos.
 * Crie uma função para corrigir esse erro.
 */
async function corrigeClientes() {
  try {
    await mongo.connect();
    const db = mongo.db("provedores");

    const colecao = db.collection("provedores");
    const resultado = await colecao
      .find({ qt: { $gte: 20 }, mensuracao: "2010-09-01" })
      .toArray();

    resultado.forEach(async (documento) => {
      const novoValor = documento.qt + 1;
      console.log(
        `Atualizando documento ${documento._id}: qt de ${documento.qt} para ${novoValor}`,
      );
      await colecao.updateOne(
        { _id: documento._id },
        { $set: { qt: novoValor } },
      );
    });
  } catch (error) {
    console;
  }
}

/**
 * 6. Os dados fornecidos possuem registros duplicados. Remova os dados redundantes via programação.
 */
async function removeDuplicados() {
  try {
    await mongo.connect();
    const db = mongo.db("provedores");
    const colecao = db.collection("provedores");

    const resultados = await colecao
      .aggregate(
        [
          {
            $group: {
              _id: {
                grupo: "$grupo",
                empresa: "$empresa",
                cnpj: "$cnpj",
                tproduto: "$tproduto",
                data: "$mensuracao",
              },
              duplicados: { $sum: 1 },
              ids: { $push: "$_id" },
            },
          },
          { $match: { duplicados: { $gt: 1 } } },
        ],
        { maxTimeMS: 60000, allowDiskUse: true },
      )
      .toArray();

    for (const registro of resultados) {
      let removido = registro.ids.shift();

      if (registro.ids.length > 0) {
        await colecao.deleteMany({ _id: { $in: registro.ids } });
        console.log("Apagando duplicados: " + registro.ids);
      }
    }
  } catch (error) {
    console.error("Erro ao remover duplicados:", error);
  }
}
