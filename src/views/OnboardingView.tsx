import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MascotMalotinho } from '../components/MascotMalotinho';
import type { GoalType, IncomeType, OnboardingPayload, RuleCategory } from '../types/budget';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Plus,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

// Opções de categoria oferecidas em cada tipo de informação.
const INCOME_CATEGORIES = ['Mesada', 'Trabalho / Bico', 'Presente', 'Venda / Desapego', 'Outro'];
const EXPENSE_CATEGORIES = [
  'Transporte',
  'Lanches & Comida',
  'Celular & Internet',
  'Jogos & Lazer',
  'Roupas',
  'Estudos & Cursos',
  'Outro',
];
const GOAL_CATEGORIES = ['Eletrônicos', 'Roupas', 'Viagem & Passeio', 'Reserva', 'Jogos', 'Outro'];

// Rascunhos usados apenas nesta tela enquanto a pessoa digita.
interface IncomeDraft {
  key: string;
  title: string;
  amount: string;
  type: IncomeType;
  category: string;
}

interface ExpenseDraft {
  key: string;
  title: string;
  amount: string;
  type: IncomeType;
  ruleCategory: RuleCategory;
  category: string;
}

interface GoalDraft {
  key: string;
  title: string;
  target: string;
  initial: string;
  type: GoalType;
  category: string;
  months: string;
}

// Gera um identificador único para cada linha do formulário,
// para o React saber qual linha mudou ou foi removida.
let draftKey = 0;
const nextKey = (): string => {
  draftKey += 1;
  return `draft-${draftKey}`;
};

// Cria uma linha vazia de ganho, gasto ou meta para o usuário preencher.
const emptyIncome = (): IncomeDraft => ({
  key: nextKey(),
  title: '',
  amount: '',
  type: 'fixo',
  category: 'Mesada',
});

const emptyExpense = (): ExpenseDraft => ({
  key: nextKey(),
  title: '',
  amount: '',
  type: 'variavel',
  ruleCategory: 'desejo',
  category: 'Lanches & Comida',
});

const emptyGoal = (): GoalDraft => ({
  key: nextKey(),
  title: '',
  target: '',
  initial: '',
  type: 'variavel',
  category: 'Outro',
  months: '3',
});

// Lê o valor digitado como número, aceitando vírgula no lugar do ponto.
const toNumber = (value: string): number => {
  const parsed = parseFloat(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
};

// Deixa o campo com borda vermelha quando o conteúdo está incorreto.
const fieldClass = (invalid: boolean, focusColor: string) =>
  `w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border text-xs focus:outline-none ${
    invalid ? 'border-[#DC2626] focus:border-[#DC2626]' : `border-[#EAE3D2] ${focusColor}`
  }`;

// Diz se a linha está totalmente vazia (nesse caso ela é simplesmente ignorada).
const isBlank = (...values: string[]): boolean => values.every((value) => value.trim() === '');

// Tela do primeiro acesso: coleta rendas, gastos e metas e monta o orçamento.
export const OnboardingView: React.FC = () => {
  const { user, completeOnboarding, navigateTo } = useApp();

  // Se o perfil já tem dados salvos, o formulário abre preenchido para revisão.
  const saved = user.onboarding;
  const isReview = Boolean(user.onboardingCompleted && saved);

  const [incomes, setIncomes] = useState<IncomeDraft[]>(() =>
    saved && saved.incomes.length > 0
      ? saved.incomes.map((item) => ({
          key: nextKey(),
          title: item.title,
          amount: String(item.amount),
          type: item.type,
          category: item.category,
        }))
      : [emptyIncome()]
  );

  const [expenses, setExpenses] = useState<ExpenseDraft[]>(() =>
    saved && saved.expenses.length > 0
      ? saved.expenses.map((item) => ({
          key: nextKey(),
          title: item.title,
          amount: String(item.amount),
          type: item.type,
          ruleCategory: item.ruleCategory,
          category: item.category,
        }))
      : [emptyExpense()]
  );

  const [goals, setGoals] = useState<GoalDraft[]>(() =>
    saved && saved.goals.length > 0
      ? saved.goals.map((item) => ({
          key: nextKey(),
          title: item.title,
          target: String(item.targetAmount),
          initial: String(item.currentAmount),
          type: item.type,
          category: item.category,
          months: String(item.deadlineMonths),
        }))
      : [emptyGoal()]
  );

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const markTouched = (field: string) =>
    setTouched((previous) => ({ ...previous, [field]: true }));

  // Regras de validação de cada tipo de linha. Linhas vazias não dão erro.
  const incomeError = (item: IncomeDraft): string | null => {
    if (isBlank(item.title, item.amount)) return null;
    if (item.title.trim().length < 2) return 'Informe uma descrição com pelo menos 2 letras.';
    if (toNumber(item.amount) <= 0) return 'Informe um valor maior que zero.';
    return null;
  };

  const expenseError = (item: ExpenseDraft): string | null => {
    if (isBlank(item.title, item.amount)) return null;
    if (item.title.trim().length < 2) return 'Informe uma descrição com pelo menos 2 letras.';
    if (toNumber(item.amount) <= 0) return 'Informe um valor maior que zero.';
    return null;
  };

  const goalError = (item: GoalDraft): string | null => {
    if (isBlank(item.title, item.target, item.initial)) return null;
    if (item.title.trim().length < 2) return 'Dê um nome para a meta (mínimo 2 letras).';
    const target = toNumber(item.target);
    const initial = toNumber(item.initial);
    if (target <= 0) return 'Informe um valor alvo maior que zero.';
    if (initial < 0) return 'O valor já guardado não pode ser negativo.';
    if (initial >= target) return 'O valor já guardado precisa ser menor que o alvo.';
    return null;
  };

  // Só permite salvar quando nada está errado e há pelo menos uma informação.
  const hasErrors =
    incomes.some((item) => Boolean(incomeError(item))) ||
    expenses.some((item) => Boolean(expenseError(item))) ||
    goals.some((item) => Boolean(goalError(item)));

  const hasData =
    incomes.some((item) => item.title.trim() !== '') ||
    expenses.some((item) => item.title.trim() !== '') ||
    goals.some((item) => item.title.trim() !== '');

  // Monta a lista final que será enviada ao servidor, descartando linhas vazias.
  const buildPayload = (): OnboardingPayload => ({
    incomes: incomes
      .filter((item) => item.title.trim().length >= 2 && toNumber(item.amount) > 0)
      .map((item) => ({
        title: item.title.trim(),
        amount: toNumber(item.amount),
        type: item.type,
        category: item.category,
      })),
    expenses: expenses
      .filter((item) => item.title.trim().length >= 2 && toNumber(item.amount) > 0)
      .map((item) => ({
        title: item.title.trim(),
        amount: toNumber(item.amount),
        type: item.type,
        category: item.category,
        ruleCategory: item.ruleCategory,
      })),
    goals: goals
      .filter((item) => {
        const target = toNumber(item.target);
        return item.title.trim().length >= 2 && target > 0 && toNumber(item.initial) < target;
      })
      .map((item) => ({
        title: item.title.trim(),
        targetAmount: toNumber(item.target),
        currentAmount: Math.max(0, toNumber(item.initial)),
        type: item.type,
        category: item.category,
        deadlineMonths: Math.min(120, Math.max(1, parseInt(item.months, 10) || 3)),
      })),
  });

  // Ao enviar: marca os campos, valida e chama o servidor para salvar o orçamento.
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const allFields: string[] = [
      ...incomes.map((item) => `income-${item.key}`),
      ...expenses.map((item) => `expense-${item.key}`),
      ...goals.map((item) => `goal-${item.key}`),
    ];
    setTouched(Object.fromEntries(allFields.map((field) => [field, true])));

    if (hasErrors) {
      setFormError('Revise os campos destacados antes de continuar.');
      return;
    }

    if (!hasData) {
      setFormError('Preencha pelo menos uma renda, um gasto ou uma meta para continuar.');
      return;
    }

    setIsSaving(true);
    const result = await completeOnboarding(buildPayload());
    setIsSaving(false);

    if (!result.success) setFormError(result.message);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-in fade-in duration-300">
      <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-[#E8F3EB] border-2 border-[#235836] flex items-center justify-center p-1 shadow-xs shrink-0">
          <MascotMalotinho size="sm" animate={false} className="w-full h-full" />
        </div>
        <div className="text-center sm:text-left">
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#E8F3EB] text-[#235836] border border-[#BEDEC6]">
            Passo 1 · Seu ponto de partida
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D2721] tracking-tight mt-1">
            {isReview ? 'Revise seu orçamento inicial' : 'Vamos montar seu orçamento'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5A44] font-medium">
            Conte quanto entra, quanto sai e o que você quer conquistar. Você poderá editar tudo
            depois na aba Orçamento.
          </p>
        </div>
      </div>

      {formError && (
        <div className="flex items-start gap-2 rounded-2xl border border-[#F5C2C2] bg-[#FDF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span className="leading-snug">{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* ---------------- Rendas ---------------- */}
        <section className="bg-white border border-[#EAE3D2] rounded-3xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#F5EFE4] pb-2">
            <h2 className="font-bold text-sm sm:text-base text-[#2D2721] flex items-center gap-1.5">
              <TrendingUp size={16} className="text-[#235836]" /> Quanto entra
            </h2>
            <button
              type="button"
              onClick={() => setIncomes((previous) => [...previous, emptyIncome()])}
              className="text-xs font-bold text-[#235836] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} /> Adicionar renda
            </button>
          </div>

          {incomes.map((item) => {
            const error = incomeError(item);
            const showError = Boolean(error) && Boolean(touched[`income-${item.key}`]);
            return (
              <div key={item.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    placeholder="Descrição (ex.: mesada, bico)"
                    value={item.title}
                    maxLength={60}
                    onChange={(event) =>
                      setIncomes((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key ? { ...entry, title: event.target.value } : entry
                        )
                      )
                    }
                    onBlur={() => markTouched(`income-${item.key}`)}
                    className={fieldClass(showError, 'focus:border-[#235836]')}
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    inputMode="decimal"
                    placeholder="Valor (R$)"
                    value={item.amount}
                    onChange={(event) =>
                      setIncomes((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key ? { ...entry, amount: event.target.value } : entry
                        )
                      )
                    }
                    onBlur={() => markTouched(`income-${item.key}`)}
                    className={fieldClass(showError, 'focus:border-[#235836]')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <select
                    value={item.type}
                    onChange={(event) =>
                      setIncomes((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, type: event.target.value as IncomeType }
                            : entry
                        )
                      )
                    }
                    className="w-full px-2 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] text-xs focus:outline-none"
                  >
                    <option value="fixo">Fixa</option>
                    <option value="variavel">Variável</option>
                  </select>
                </div>
                <div className="sm:col-span-2 flex items-center gap-1">
                  <select
                    value={item.category}
                    onChange={(event) =>
                      setIncomes((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, category: event.target.value }
                            : entry
                        )
                      )
                    }
                    className="w-full px-2 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] text-xs focus:outline-none"
                  >
                    {INCOME_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Remover renda"
                    onClick={() =>
                      setIncomes((previous) => previous.filter((entry) => entry.key !== item.key))
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {showError && (
                  <p className="sm:col-span-12 text-[11px] font-semibold text-[#B33D26]">{error}</p>
                )}
              </div>
            );
          })}
        </section>

        {/* ---------------- Gastos ---------------- */}
        <section className="bg-white border border-[#EAE3D2] rounded-3xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#F5EFE4] pb-2">
            <h2 className="font-bold text-sm sm:text-base text-[#2D2721] flex items-center gap-1.5">
              <TrendingDown size={16} className="text-[#B33D26]" /> Quanto sai
            </h2>
            <button
              type="button"
              onClick={() => setExpenses((previous) => [...previous, emptyExpense()])}
              className="text-xs font-bold text-[#B33D26] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} /> Adicionar gasto
            </button>
          </div>

          {expenses.map((item) => {
            const error = expenseError(item);
            const showError = Boolean(error) && Boolean(touched[`expense-${item.key}`]);
            return (
              <div key={item.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    placeholder="Descrição (ex.: transporte, lanche)"
                    value={item.title}
                    maxLength={60}
                    onChange={(event) =>
                      setExpenses((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key ? { ...entry, title: event.target.value } : entry
                        )
                      )
                    }
                    onBlur={() => markTouched(`expense-${item.key}`)}
                    className={fieldClass(showError, 'focus:border-[#B33D26]')}
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    inputMode="decimal"
                    placeholder="Valor (R$)"
                    value={item.amount}
                    onChange={(event) =>
                      setExpenses((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key ? { ...entry, amount: event.target.value } : entry
                        )
                      )
                    }
                    onBlur={() => markTouched(`expense-${item.key}`)}
                    className={fieldClass(showError, 'focus:border-[#B33D26]')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <select
                    value={item.ruleCategory}
                    onChange={(event) =>
                      setExpenses((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, ruleCategory: event.target.value as RuleCategory }
                            : entry
                        )
                      )
                    }
                    className="w-full px-2 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] text-xs focus:outline-none"
                  >
                    <option value="necessidade">Necessidade</option>
                    <option value="desejo">Desejo</option>
                  </select>
                </div>
                <div className="sm:col-span-2 flex items-center gap-1">
                  <select
                    value={item.category}
                    onChange={(event) =>
                      setExpenses((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, category: event.target.value }
                            : entry
                        )
                      )
                    }
                    className="w-full px-2 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] text-xs focus:outline-none"
                  >
                    {EXPENSE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Remover gasto"
                    onClick={() =>
                      setExpenses((previous) => previous.filter((entry) => entry.key !== item.key))
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {showError && (
                  <p className="sm:col-span-12 text-[11px] font-semibold text-[#B33D26]">{error}</p>
                )}
              </div>
            );
          })}
        </section>

        {/* ---------------- Metas ---------------- */}
        <section className="bg-white border border-[#EAE3D2] rounded-3xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#F5EFE4] pb-2">
            <h2 className="font-bold text-sm sm:text-base text-[#2D2721] flex items-center gap-1.5">
              <Target size={16} className="text-[#8C581F]" /> Suas metas iniciais
            </h2>
            <button
              type="button"
              onClick={() => setGoals((previous) => [...previous, emptyGoal()])}
              className="text-xs font-bold text-[#8C581F] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} /> Adicionar meta
            </button>
          </div>

          <p className="text-[11px] text-[#8C7A68]">
            Classifique cada meta: <strong>fixa</strong> é um valor que você guarda todo mês;
            <strong> variável</strong> depende do que sobrar.
          </p>

          {goals.map((item) => {
            const error = goalError(item);
            const showError = Boolean(error) && Boolean(touched[`goal-${item.key}`]);
            return (
              <div key={item.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Nome da meta"
                    value={item.title}
                    maxLength={60}
                    onChange={(event) =>
                      setGoals((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key ? { ...entry, title: event.target.value } : entry
                        )
                      )
                    }
                    onBlur={() => markTouched(`goal-${item.key}`)}
                    className={fieldClass(showError, 'focus:border-[#8C581F]')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    inputMode="decimal"
                    placeholder="Alvo (R$)"
                    value={item.target}
                    onChange={(event) =>
                      setGoals((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key ? { ...entry, target: event.target.value } : entry
                        )
                      )
                    }
                    onBlur={() => markTouched(`goal-${item.key}`)}
                    className={fieldClass(showError, 'focus:border-[#8C581F]')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    placeholder="Já tenho"
                    value={item.initial}
                    onChange={(event) =>
                      setGoals((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key ? { ...entry, initial: event.target.value } : entry
                        )
                      )
                    }
                    onBlur={() => markTouched(`goal-${item.key}`)}
                    className={fieldClass(showError, 'focus:border-[#8C581F]')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <select
                    value={item.type}
                    onChange={(event) =>
                      setGoals((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, type: event.target.value as GoalType }
                            : entry
                        )
                      )
                    }
                    className="w-full px-2 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] text-xs focus:outline-none"
                  >
                    <option value="fixa">Fixa</option>
                    <option value="variavel">Variável</option>
                  </select>
                </div>
                <div className="sm:col-span-2 flex items-center gap-1">
                  <select
                    value={item.category}
                    onChange={(event) =>
                      setGoals((previous) =>
                        previous.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, category: event.target.value }
                            : entry
                        )
                      )
                    }
                    className="w-full px-2 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] text-xs focus:outline-none"
                  >
                    {GOAL_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Remover meta"
                    onClick={() =>
                      setGoals((previous) => previous.filter((entry) => entry.key !== item.key))
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {showError && (
                  <p className="sm:col-span-12 text-[11px] font-semibold text-[#B33D26]">{error}</p>
                )}
              </div>
            );
          })}
        </section>

        <div className="flex flex-col-reverse sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => navigateTo(isReview ? 'orcamento' : 'home')}
            className="flex-1 py-2.5 px-4 bg-[#F2ECE0] text-[#6E5A44] font-bold text-xs rounded-xl cursor-pointer"
          >
            {isReview ? 'Voltar sem salvar' : 'Preencher depois'}
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex-1 py-2.5 px-4 bg-[#235836] hover:bg-[#1A4529] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Salvando…</span>
              </>
            ) : (
              <>
                {isReview ? <CheckCircle2 size={15} /> : <ArrowRight size={15} />}
                <span>{isReview ? 'Salvar alterações' : 'Criar meu orçamento'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
