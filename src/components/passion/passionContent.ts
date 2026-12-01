import { Brain, Code, Cpu, type LucideIcon } from 'lucide-react';
import type { CodeLanguage } from '@/lib/syntaxHighlight';

export type PassionId = 'ai' | 'dotnet' | 'embedded';

export interface Passion {
  id: PassionId;
  icon: LucideIcon;
  titleKey: string;
  descriptionKey: string;
  file: string;
  language: CodeLanguage;
  code: string;
}

export const PASSIONS: Passion[] = [
  {
    id: 'ai',
    icon: Brain,
    titleKey: 'hero.aiTitle',
    descriptionKey: 'hero.aiDesc',
    file: 'rag_pipeline.py',
    language: 'python',
    code: [
      '# Pipeline RAG',
      'docs = loader.load("factures/")',
      'store = FAISS.from_documents(docs, embeddings)',
      'chain = RetrievalQA(llm=llm, retriever=store.as_retriever())',
      'answer = chain.run("Montant TTC de la facture ?")',
      'print(answer)  # → 1 250,00 €',
    ].join('\n'),
  },
  {
    id: 'dotnet',
    icon: Code,
    titleKey: 'hero.dotnetTitle',
    descriptionKey: 'hero.dotnetDesc',
    file: 'InvoiceController.cs',
    language: 'csharp',
    code: [
      '[ApiController, Route("api/invoices")]',
      'public class InvoiceController : ControllerBase {',
      '    [HttpPost, Authorize]',
      '    public async Task<IActionResult> Send(InvoiceDto dto)',
      '        => Ok(await _service.SendAsync(dto));',
      '}',
    ].join('\n'),
  },
  {
    id: 'embedded',
    icon: Cpu,
    titleKey: 'hero.embeddedTitle',
    descriptionKey: 'hero.embeddedDesc',
    file: 'sensor.c',
    language: 'c',
    code: [
      '// Lecture capteur IoT',
      'void loop() {',
      '    float t = dht.readTemperature();',
      '    if (t > 30.0) digitalWrite(FAN_PIN, HIGH);',
      '    mqtt.publish("home/temp", String(t));',
      '    delay(2000);',
      '}',
    ].join('\n'),
  },
];

/** Hauteur réservée dans l'éditeur : celle de l'extrait le plus long. */
export const CODE_ROWS = Math.max(...PASSIONS.map((passion) => passion.code.split('\n').length));
