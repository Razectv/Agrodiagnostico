import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});
const demo = {
  "516736.04": {
    description: "Tensão do sensor de posição de inclinação longitudinal do chassi abaixo do limite.",
    cc: "9844",
    component: "Sensor de inclinação longitudinal do chassi",
    system: "Chassi",
    limit: "< 0,20 V",
    connector: "XB130",
    confidence: "Alta para descrição e limite; confirme pinagem e valores adicionais no esquema da configuração.",
    tests: [
      "Localizar o sensor e o conector associado.",
      "Conferir alimentação de referência e retorno/terra.",
      "Medir o sinal do CC# 9844 e comparar com o limite documentado.",
      "Se estiver baixo, inspecionar conector, oxidação, chicote, curto com terra, ajuste mecânico e sensor."
    ],
    causes: [
      "Sensor defeituoso ou fora de ajuste",
      "Fio de sinal em curto com terra",
      "Conector oxidado ou com mau contato",
      "Chicote rompido ou danificado",
      "Problema de alimentação/terra"
    ]
  }
};

function buildPrompt({code, brand, model, system}) {
  return `Você é o motor de diagnóstico técnico do AgroDiag IA.
Analise o código de falha abaixo para a máquina informada.

Código: ${code}
Marca: ${brand}
Modelo: ${model}
Sistema selecionado: ${system}

REGRAS:
- Não invente pinagem, cores de fios, tensões, resistências ou localização.
- Diferencie informação confirmada de hipótese.
- Se não houver dados suficientes, diga explicitamente que precisa da documentação específica.
- Priorize diagnóstico seguro e testes não destrutivos.
- Responda em português do Brasil.
- Organize em: descrição, componente, sistema, CC#, limite/valor, conector, resumo, testes em ordem, possíveis causas, nível de confiança.
- Para cada valor elétrico específico, informe que precisa ser confirmado na documentação quando não houver fonte fornecida.
- Não mande o usuário substituir peças sem antes indicar testes que sustentem a conclusão.`;
}

app.get("/api/status", (req,res) => {
  res.json({ ok:true, configured:Boolean(client), model:process.env.OPENAI_MODEL || "gpt-5.6-luna" });
});

app.post("/api/diagnosticar", async (req,res) => {
  try {
    const {code="", brand="John Deere", model="S790", system="Todos os sistemas"} = req.body || {};
    const normalized = String(code).trim();
    if (!normalized) return res.status(400).json({ok:false,error:"Informe o código de falha."});

    // Deterministic technical seed for the first known code.
    if (demo[normalized]) {
      return res.json({ok:true, source:"base-demo", code:normalized, machine:`${brand} ${model}`, data:demo[normalized]});
    }

    if (!client) {
      return res.status(503).json({ok:false,error:"A API ainda não está configurada. Preencha OPENAI_API_KEY no arquivo .env."});
    }

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
      input: buildPrompt({code:normalized,brand,model,system})
    });

    res.json({
      ok:true,
      source:"openai",
      code:normalized,
      machine:`${brand} ${model}`,
      text:response.output_text || "A IA não retornou texto."
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ok:false,error:"Falha ao consultar o motor de diagnóstico.",detail:err?.message || String(err)});
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`AgroDiag IA V5 rodando na porta ${port}`);
});
