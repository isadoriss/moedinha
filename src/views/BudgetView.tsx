import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  GoalItem,
  GoalType,
  IncomeItem,
  IncomeType,
  ExpenseItem,
  ExpenseType,
  RuleCategory,
} from '../types/budget';
import { MascotMalotinho } from '../components/MascotMalotinho';
import { MascotMoedito } from '../components/MascotMoedito';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Target,
  Plus,
  Trash2,
  PieChart,
  BarChart3,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Coins,
  DollarSign,
  Heart,
  HelpCircle,
  Tag,
  Clock,
} from 'lucide-react';

// Bloco reutilizável exibido quando uma lista está vazia,
// com uma explicação simples e um botão para começar.
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="p-4 sm:p-5 rounded-2xl border border-dashed border-[#D9CFB8] bg-[#FFFDF9] text-center space-y-1.5">
    <div className="flex justify-center text-[#8C7A68]">{icon}</div>
    <p className="font-bold text-sm text-[#2D2721]">{title}</p>
    <p className="text-[11px] sm:text-xs text-[#8C7A68] leading-relaxed max-w-md mx-auto">
      {description}
    </p>
    {action && <div className="pt-1 flex justify-center">{action}</div>}
  </div>
);

export const BudgetView: React.FC = () => {
  const {
    user,
    incomes,
    expenses,
    goals,
    addIncome,
    deleteIncome,
    addExpense,
    deleteExpense,
    addGoal,
    depositToGoal,
    deleteGoal,
    resetBudget,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'graficos' | 'ganhos' | 'gastos' | 'metas'>('graficos');
  // Pergunta "tem certeza?" antes de apagar o orçamento.
  const [confirmReset, setConfirmReset] = useState(false);

  // Modals state
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [depositModalGoal, setDepositModalGoal] = useState<GoalItem | null>(null);
  const [depositAmount, setDepositAmount] = useState<string>('15');
  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  // Campos já visitados: os erros só aparecem depois que o usuário interage com o campo
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const markTouched = (field: string) =>
    setTouched((previous) => ({ ...previous, [field]: true }));

  // Cada abertura de modal começa limpa (sem erros antigos marcados)
  useEffect(() => {
    if (showIncomeModal || showExpenseModal || showGoalModal || Boolean(depositModalGoal)) {
      setTouched({});
    }
  }, [showIncomeModal, showExpenseModal, showGoalModal, depositModalGoal]);

  // New Income Form State
  const [newIncomeTitle, setNewIncomeTitle] = useState('');
  const [newIncomeAmount, setNewIncomeAmount] = useState('');
  const [newIncomeType, setNewIncomeType] = useState<IncomeType>('fixo');
  const [newIncomeCategory, setNewIncomeCategory] = useState<IncomeItem['category']>('Mesada');

  // New Expense Form State
  const [newExpenseTitle, setNewExpenseTitle] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');
  const [newExpenseType, setNewExpenseType] = useState<ExpenseType>('variavel');
  const [newExpenseCategory, setNewExpenseCategory] = useState<ExpenseItem['category']>('Lanches & Comida');
  const [newExpenseRule, setNewExpenseRule] = useState<RuleCategory>('desejo');

  // New Goal Form State
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalInitial, setNewGoalInitial] = useState('');
  const [newGoalMonths, setNewGoalMonths] = useState('3');
  const [newGoalCategory, setNewGoalCategory] = useState<GoalItem['category']>('Eletrônicos');
  const [newGoalType, setNewGoalType] = useState<GoalType>('variavel');

  // Calculations
  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const fixedIncome = incomes.filter((i) => i.type === 'fixo').reduce((sum, i) => sum + i.amount, 0);
  const variableIncome = incomes.filter((i) => i.type === 'variavel').reduce((sum, i) => sum + i.amount, 0);

  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const fixedExpenses = expenses.filter((e) => e.type === 'fixo').reduce((sum, e) => sum + e.amount, 0);
  const variableExpenses = expenses.filter((e) => e.type === 'variavel').reduce((sum, e) => sum + e.amount, 0);

  const netBalance = totalIncome - totalExpenses;

  // 50-30-20 Rule Calculations
  const necessityExpenses = expenses.filter((e) => e.ruleCategory === 'necessidade').reduce((sum, e) => sum + e.amount, 0);
  const wantExpenses = expenses.filter((e) => e.ruleCategory === 'desejo').reduce((sum, e) => sum + e.amount, 0);

  const totalGoalsSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalGoalsTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);

  // Percentuais sobre a renda do mês (divisão protegida e sempre dentro de 0-100%)
  const baseIncome = Math.max(1, totalIncome);
  const pctNecessities = Math.min(100, Math.round((necessityExpenses / baseIncome) * 100));
  const pctWants = Math.min(100, Math.round((wantExpenses / baseIncome) * 100));
  const pctSavings = Math.min(100, Math.max(0, Math.round((netBalance / baseIncome) * 100)));
  const expenseShareOfIncome = Math.min(100, Math.round((totalExpenses / baseIncome) * 100));

  // Limites da regra 50-30-20 sempre calculados sobre a renda do mês
  const idealNecessities = totalIncome * 0.5;
  const idealWants = totalIncome * 0.3;
  const idealSavings = totalIncome * 0.2;

  // Prévia da regra dentro dos modais de novo ganho / novo gasto
  const typedIncome = parseFloat(newIncomeAmount.replace(',', '.')) || 0;
  const projectedIncome = totalIncome + Math.max(0, typedIncome);
  const typedExpense = parseFloat(newExpenseAmount.replace(',', '.')) || 0;
  const typedExpenseLimit = totalIncome * (newExpenseRule === 'necessidade' ? 0.5 : 0.3);

  // ---------------------------------------------------------------
  // Validação dos formulários: nada é enviado (nem comemora) sem estar válido
  // ---------------------------------------------------------------
  const incomeTitleError =
    newIncomeTitle.trim().length < 2 ? 'Informe uma descrição com pelo menos 2 letras.' : null;
  const incomeAmountError = typedIncome > 0 ? null : 'Informe um valor maior que zero.';
  const isIncomeValid = !incomeTitleError && !incomeAmountError;

  const expenseTitleError =
    newExpenseTitle.trim().length < 2 ? 'Informe uma descrição com pelo menos 2 letras.' : null;
  const expenseAmountError = typedExpense > 0 ? null : 'Informe um valor maior que zero.';
  const isExpenseValid = !expenseTitleError && !expenseAmountError;

  const parsedGoalTarget = parseFloat(newGoalTarget.replace(',', '.')) || 0;
  const parsedGoalInitial =
    newGoalInitial.trim() === '' ? 0 : parseFloat(newGoalInitial.replace(',', '.')) || 0;
  const parsedGoalMonths = parseInt(newGoalMonths, 10) || 0;

  const goalTitleError =
    newGoalTitle.trim().length < 2 ? 'Dê um nome para a meta (mínimo 2 letras).' : null;
  const goalTargetError =
    parsedGoalTarget > 0 ? null : 'Informe um preço alvo maior que zero.';
  const goalInitialError =
    parsedGoalInitial < 0
      ? 'O valor já guardado não pode ser negativo.'
      : parsedGoalTarget > 0 && parsedGoalInitial >= parsedGoalTarget
      ? 'O valor já guardado precisa ser menor que o preço alvo.'
      : null;
  const goalMonthsError =
    parsedGoalMonths >= 1 && parsedGoalMonths <= 120 ? null : 'Informe um prazo entre 1 e 120 meses.';
  const isGoalValid = !goalTitleError && !goalTargetError && !goalInitialError && !goalMonthsError;

  const parsedDeposit = parseFloat(depositAmount.replace(',', '.')) || 0;
  const depositRemaining = depositModalGoal
    ? Math.max(0, depositModalGoal.targetAmount - depositModalGoal.currentAmount)
    : 0;
  const depositError =
    depositModalGoal && depositRemaining <= 0
      ? 'Esta meta já foi atingida.'
      : parsedDeposit > 0
      ? null
      : 'Informe um valor maior que zero.';
  const isDepositValid = !depositError;

  // Classes de input que ficam vermelhas quando o campo está inválido e já foi visitado
  const fieldClass = (invalid: boolean, focusColor: string) =>
    `w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border text-xs focus:outline-none ${
      invalid ? 'border-[#DC2626] focus:border-[#DC2626]' : `border-[#EAE3D2] ${focusColor}`
    }`;

  // Novo ganho — bloqueado enquanto houver campo inválido
  const handleCreateIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    markTouched('incomeTitle');
    markTouched('incomeAmount');

    if (!isIncomeValid || isSaving) return;

    const title = newIncomeTitle.trim();
    setIsSaving(true);
    const res = await addIncome({
      title,
      amount: typedIncome,
      type: newIncomeType,
      category: newIncomeCategory,
    });
    setIsSaving(false);

    if (!res.success) return; // o motivo do erro já aparece no aviso global

    setNewIncomeTitle('');
    setNewIncomeAmount('');
    setTouched({});
    setShowIncomeModal(false);
    triggerFeedback(`Ganho "${title}" adicionado com sucesso!`, 'success');
  };

  // Novo gasto — bloqueado enquanto houver campo inválido
  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    markTouched('expenseTitle');
    markTouched('expenseAmount');

    if (!isExpenseValid || isSaving) return;

    const title = newExpenseTitle.trim();
    setIsSaving(true);
    const res = await addExpense({
      title,
      amount: typedExpense,
      type: newExpenseType,
      category: newExpenseCategory,
      ruleCategory: newExpenseRule,
    });
    setIsSaving(false);

    if (!res.success) return;

    setNewExpenseTitle('');
    setNewExpenseAmount('');
    setTouched({});
    setShowExpenseModal(false);
    triggerFeedback(`Gasto "${title}" registrado!`, 'info');
  };

  // Nova meta — bloqueada enquanto houver campo inválido
  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    ['goalTitle', 'goalTarget', 'goalInitial', 'goalMonths'].forEach(markTouched);

    if (!isGoalValid || isSaving) return;

    const title = newGoalTitle.trim();
    setIsSaving(true);
    const res = await addGoal({
      title,
      targetAmount: parsedGoalTarget,
      currentAmount: parsedGoalInitial,
      category: newGoalCategory,
      type: newGoalType,
      deadlineMonths: parsedGoalMonths,
      icon:
        newGoalCategory === 'Eletrônicos'
          ? 'headphones'
          : newGoalCategory === 'Roupas'
          ? 'shopping-bag'
          : 'target',
    });
    setIsSaving(false);

    if (!res.success) return;

    setNewGoalTitle('');
    setNewGoalTarget('');
    setNewGoalInitial('');
    setNewGoalMonths('3');
    setNewGoalType('variavel');
    setTouched({});
    setShowGoalModal(false);
    triggerFeedback(`Meta "${title}" cadastrada! Vamos conquistar!`, 'success');
  };

  // Depósito em meta — bloqueado enquanto o valor não for válido
  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    markTouched('depositAmount');

    if (!depositModalGoal || !isDepositValid || isSaving) return;

    setIsSaving(true);
    const res = await depositToGoal(depositModalGoal.id, parsedDeposit);
    setIsSaving(false);

    if (!res.success) return;

    setDepositModalGoal(null);
    setTouched({});
    triggerFeedback(res.message, 'success');
  };

  // Apaga ganhos, gastos e metas depois da confirmação do usuário.
  const handleConfirmReset = async () => {
    setIsSaving(true);
    const res = await resetBudget();
    setIsSaving(false);
    setConfirmReset(false);
    if (res.success) {
      triggerFeedback('Orçamento limpo. Preencha o cadastro inicial para recomeçar.', 'info');
    }
  };

  const triggerFeedback = (text: string, type: 'success' | 'info' | 'warning') => {
    setFeedbackMessage({ text, type });
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  // Arredonda para baixo: a barra só chega a 100% quando a meta é realmente atingida
  const goalProgress = (goal: GoalItem): number => {
    if (goal.targetAmount <= 0) return 0;
    if (goal.currentAmount >= goal.targetAmount) return 100;
    return Math.min(99, Math.max(0, Math.floor((goal.currentAmount / goal.targetAmount) * 100)));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-in fade-in duration-300">
      {/* Header with Mascot presence */}
      <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-16 h-16 rounded-2xl bg-[#E8F3EB] border-2 border-[#235836] flex items-center justify-center p-1 shadow-xs shrink-0">
            <MascotMalotinho size="sm" animate={false} className="w-full h-full" />
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#E8F3EB] text-[#235836] border border-[#BEDEC6]">
                Planejamento & Bom Senso
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D2721] tracking-tight mt-0.5">
              Meu Orçamento Pessoal
            </h1>
            <p className="text-xs sm:text-sm text-[#6E5A44] font-medium">
              Controle o que entra, organize o que sai e acompanhe suas metas no gráfico.
            </p>
          </div>
        </div>

        {/* Quick action shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowIncomeModal(true)}
            className="py-2 px-3.5 bg-[#235836] hover:bg-[#1A4529] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>Ganho</span>
          </button>
          <button
            onClick={() => setShowExpenseModal(true)}
            className="py-2 px-3.5 bg-[#B33D26] hover:bg-[#99311E] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>Gasto</span>
          </button>
          <button
            onClick={() => setShowGoalModal(true)}
            className="py-2 px-3.5 bg-[#FAF3D8] hover:bg-[#F3E8C0] text-[#8C581F] border border-[#E8D4A2] font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Target size={14} />
            <span>Meta</span>
          </button>
        </div>
      </div>

      {/* Lembrete para quem ainda não preencheu o cadastro inicial */}
      {!user.onboardingCompleted && (
        <div className="bg-[#FFF9EE] border border-[#E8D4A2] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Sparkles size={20} className="text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-[#8C581F]">Complete seu cadastro inicial</p>
              <p className="text-xs text-[#6E5A44] leading-relaxed">
                Informe suas rendas, gastos e metas para o Moedinha montar o seu orçamento. Tudo
                pode ser revisto depois.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigateTo('onboarding')}
            className="w-full sm:w-auto py-2 px-3.5 bg-[#8C581F] hover:bg-[#704212] text-white font-bold text-xs rounded-xl shadow-xs transition-all shrink-0 cursor-pointer"
          >
            Preencher agora
          </button>
        </div>
      )}

      {/* Temporary feedback banner */}
      {feedbackMessage && (
        <div
          className={`p-3 rounded-2xl text-xs font-bold text-center border animate-in fade-in ${
            feedbackMessage.type === 'success'
              ? 'bg-[#E8F3EB] border-[#BEDEC6] text-[#144222]'
              : feedbackMessage.type === 'warning'
              ? 'bg-[#FFF3EE] border-[#FCD2C0] text-[#C2410C]'
              : 'bg-[#F0F7FF] border-[#BFDBFE] text-[#1E40AF]'
          }`}
        >
          {feedbackMessage.text}
        </div>
      )}

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total de ganhos */}
        <div className="bg-white border border-[#EAE3D2] rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#235836]">
            <span>Ganhos no mês</span>
            <TrendingUp size={16} className="shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-extrabold text-[#235836] tabular-nums mt-1.5">
            R$ {totalIncome.toFixed(2)}
          </p>
          <div className="mt-1 space-y-0.5 text-[11px] text-[#8C7A68]">
            <p>Fixos: R$ {fixedIncome.toFixed(2)}</p>
            <p>Variáveis: R$ {variableIncome.toFixed(2)}</p>
          </div>
        </div>

        {/* Card 2: Total de gastos */}
        <div className="bg-white border border-[#EAE3D2] rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#B33D26]">
            <span>Gastos no mês</span>
            <TrendingDown size={16} className="shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-extrabold text-[#B33D26] tabular-nums mt-1.5">
            R$ {totalExpenses.toFixed(2)}
          </p>
          <div className="mt-1 space-y-0.5 text-[11px] text-[#8C7A68]">
            <p>Fixos: R$ {fixedExpenses.toFixed(2)}</p>
            <p>Variáveis: R$ {variableExpenses.toFixed(2)}</p>
          </div>
        </div>

        {/* Card 3: Saldo livre */}
        <div
          className={`border rounded-2xl p-4 shadow-xs ${
            netBalance >= 0 ? 'bg-[#FFF9EE] border-[#E8D4A2]' : 'bg-[#FFF3EE] border-[#FCD2C0]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#8C581F]">
            <span>Saldo livre</span>
            <Wallet size={16} className="shrink-0" />
          </div>
          <p
            className={`text-lg sm:text-2xl font-black tabular-nums mt-1.5 ${
              netBalance >= 0 ? 'text-[#8C581F]' : 'text-[#B33D26]'
            }`}
          >
            R$ {netBalance.toFixed(2)}
          </p>
          <p className="mt-1 text-[11px] font-medium text-[#8C7A68]">
            {netBalance >= 0 ? 'Livre para suas metas 🎉' : 'Gastos acima dos ganhos ⚠️'}
          </p>
        </div>

        {/* Card 4: Metas */}
        <div className="bg-white border border-[#EAE3D2] rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#8C581F]">
            <span>Guardado em metas</span>
            <Target size={16} className="shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-extrabold text-[#2D2721] tabular-nums mt-1.5">
            R$ {totalGoalsSaved.toFixed(2)}
          </p>
          <div className="mt-1 text-[11px] text-[#8C7A68]">
            <p>
              de R$ {totalGoalsTarget.toFixed(2)} · {goals.length}{' '}
              {goals.length === 1 ? 'meta' : 'metas'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 items-center p-1 bg-[#EAE3D2]/60 rounded-2xl gap-1">
        <button
          onClick={() => setActiveTab('graficos')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'graficos'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <BarChart3 size={16} className={activeTab === 'graficos' ? 'text-[#8C581F]' : ''} />
          <span>Gráficos</span>
        </button>

        <button
          onClick={() => setActiveTab('ganhos')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'ganhos'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <TrendingUp size={16} className={activeTab === 'ganhos' ? 'text-[#235836]' : ''} />
          <span>Ganhos ({incomes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('gastos')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'gastos'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <TrendingDown size={16} className={activeTab === 'gastos' ? 'text-[#B33D26]' : ''} />
          <span>Gastos ({expenses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('metas')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'metas'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <Target size={16} className={activeTab === 'metas' ? 'text-[#D97706]' : ''} />
          <span>Metas ({goals.length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: GRÁFICOS & COMPARATIVOS VISUAIS                     */}
      {/* ========================================================= */}
      {activeTab === 'graficos' && (
        <div className="space-y-6">
          {/* Gráfico 1: Balanço Geral (Entradas vs Saídas vs Saldo) */}
          <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F5EFE4] pb-3">
              <div className="min-w-0">
                <h3 className="font-extrabold text-base sm:text-lg text-[#2D2721]">
                  Comparativo Geral: Entradas vs. Saídas
                </h3>
                <p className="text-xs text-[#8C7A68]">
                  Veja o equilíbrio entre tudo o que você ganha e o que você gasta no mês.
                </p>
              </div>
              <span className="text-xs font-bold text-[#8C581F] bg-[#FAF3D8] px-2.5 py-1 rounded-full shrink-0">
                Balanço Mensal
              </span>
            </div>

            {/* Barras comparativas — rótulos fora da barra para manter a escala legível */}
            <div className="space-y-4 pt-2">
              {/* Entradas */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs font-bold">
                  <span className="text-[#235836] flex items-center gap-1">
                    <TrendingUp size={14} /> Entradas
                  </span>
                  <span className="text-[#235836] tabular-nums font-extrabold">
                    R$ {totalIncome.toFixed(2)} · 100%
                  </span>
                </div>
                <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                  <div className="h-full w-full bg-[#235836] rounded-full" />
                </div>
                <p className="text-[11px] text-[#8C7A68]">
                  Fixos R$ {fixedIncome.toFixed(2)} · Variáveis R$ {variableIncome.toFixed(2)}
                </p>
              </div>

              {/* Saídas */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs font-bold">
                  <span className="text-[#B33D26] flex items-center gap-1">
                    <TrendingDown size={14} /> Saídas
                  </span>
                  <span className="text-[#B33D26] tabular-nums font-extrabold">
                    R$ {totalExpenses.toFixed(2)} · {expenseShareOfIncome}%
                  </span>
                </div>
                <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#B33D26] rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(2, expenseShareOfIncome)}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#8C7A68]">
                  Fixos R$ {fixedExpenses.toFixed(2)} · Variáveis R$ {variableExpenses.toFixed(2)}
                </p>
              </div>

              {/* Saldo livre */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs font-bold">
                  <span className="text-[#8C581F] flex items-center gap-1">
                    <Coins size={14} className="text-[#D97706]" /> Saldo livre
                  </span>
                  <span
                    className={`tabular-nums font-extrabold ${
                      netBalance >= 0 ? 'text-[#8C581F]' : 'text-[#B33D26]'
                    }`}
                  >
                    R$ {netBalance.toFixed(2)} · {pctSavings}%
                  </span>
                </div>
                <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      netBalance >= 0 ? 'bg-[#8C581F]' : 'bg-[#991B1B]'
                    }`}
                    style={{ width: `${netBalance >= 0 ? Math.max(2, pctSavings) : 2}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#8C7A68]">
                  {netBalance >= 0
                    ? 'Disponível para guardar nas suas metas'
                    : 'Déficit: os gastos passaram das entradas'}
                </p>
              </div>
            </div>
          </div>

          {/* Gráfico 2: Composição Fixos vs. Variáveis (Grid 2 colunas) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box 1: Composição dos Ganhos */}
            <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#2D2721] flex items-center gap-1.5">
                  <TrendingUp size={16} className="text-[#235836]" />
                  Composição dos ganhos
                </h4>
                <span className="text-xs text-[#8C7A68] font-bold">
                  R$ {totalIncome.toFixed(2)}
                </span>
              </div>

              {/* Segmented Bar for Incomes */}
              <div className="h-4 w-full bg-[#EAE3D2] rounded-full overflow-hidden flex">
                <div
                  className="bg-[#235836] h-full"
                  style={{ width: `${totalIncome > 0 ? (fixedIncome / totalIncome) * 100 : 50}%` }}
                  title={`Fixos: R$ ${fixedIncome}`}
                />
                <div
                  className="bg-[#4ADE80] h-full"
                  style={{ width: `${totalIncome > 0 ? (variableIncome / totalIncome) * 100 : 50}%` }}
                  title={`Variáveis: R$ ${variableIncome}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#235836] shrink-0" />
                  <div>
                    <span className="text-[#8C7A68] block text-[10px]">FIXOS</span>
                    <span className="font-bold text-[#2D2721]">
                      R$ {fixedIncome.toFixed(2)} ({totalIncome > 0 ? Math.round((fixedIncome / totalIncome) * 100) : 0}%)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#4ADE80] shrink-0" />
                  <div>
                    <span className="text-[#8C7A68] block text-[10px]">VARIÁVEIS</span>
                    <span className="font-bold text-[#2D2721]">
                      R$ {variableIncome.toFixed(2)} ({totalIncome > 0 ? Math.round((variableIncome / totalIncome) * 100) : 0}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Box 2: Composição dos Gastos */}
            <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#2D2721] flex items-center gap-1.5">
                  <TrendingDown size={16} className="text-[#B33D26]" />
                  Composição dos gastos
                </h4>
                <span className="text-xs text-[#8C7A68] font-bold">
                  R$ {totalExpenses.toFixed(2)}
                </span>
              </div>

              {/* Segmented Bar for Expenses */}
              <div className="h-4 w-full bg-[#EAE3D2] rounded-full overflow-hidden flex">
                <div
                  className="bg-[#B33D26] h-full"
                  style={{ width: `${totalExpenses > 0 ? (fixedExpenses / totalExpenses) * 100 : 50}%` }}
                  title={`Fixos: R$ ${fixedExpenses}`}
                />
                <div
                  className="bg-[#F87171] h-full"
                  style={{ width: `${totalExpenses > 0 ? (variableExpenses / totalExpenses) * 100 : 50}%` }}
                  title={`Variáveis: R$ ${variableExpenses}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#B33D26] shrink-0" />
                  <div>
                    <span className="text-[#8C7A68] block text-[10px]">FIXOS (Essenciais)</span>
                    <span className="font-bold text-[#2D2721]">
                      R$ {fixedExpenses.toFixed(2)} ({totalExpenses > 0 ? Math.round((fixedExpenses / totalExpenses) * 100) : 0}%)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#F87171] shrink-0" />
                  <div>
                    <span className="text-[#8C7A68] block text-[10px]">VARIÁVEIS (Lazer/Lanches)</span>
                    <span className="font-bold text-[#2D2721]">
                      R$ {variableExpenses.toFixed(2)} ({totalExpenses > 0 ? Math.round((variableExpenses / totalExpenses) * 100) : 0}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Gráfico 3: Termômetro da Regra 50-30-20, sempre recalculado sobre a renda atual */}
          <div className="bg-[#FFFDF9] border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-bold tracking-wider text-[#8C581F] uppercase">
                  DIAGNÓSTICO PEDAGÓGICO
                </span>
                <h3 className="font-extrabold text-base sm:text-lg text-[#2D2721]">
                  Termômetro da Regra 50-30-20
                </h3>
                <p className="text-xs text-[#6E5A44]">
                  Renda do mês: R$ {totalIncome.toFixed(2)} — os limites abaixo se ajustam a cada
                  ganho ou gasto registrado.
                </p>
              </div>

              <button
                onClick={() => navigateTo('aprender')}
                className="text-xs font-bold text-[#8C581F] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
              >
                Rever a aula 📖
              </button>
            </div>

            {/* Comparação das 3 categorias com os limites em reais */}
            <div className="space-y-3.5 pt-1">
              {/* 50% Necessidades */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs font-bold">
                  <span className="text-[#235836]">Necessidades · até 50%</span>
                  <span className="tabular-nums text-[#235836]">
                    R$ {necessityExpenses.toFixed(2)} de R$ {idealNecessities.toFixed(2)} (
                    {pctNecessities}%)
                  </span>
                </div>
                <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pctNecessities <= 50 ? 'bg-[#235836]' : 'bg-[#EA580C]'
                    }`}
                    style={{ width: `${Math.min(100, pctNecessities)}%` }}
                  />
                </div>
              </div>

              {/* 30% Desejos */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs font-bold">
                  <span className="text-[#D97706]">Desejos e lazer · até 30%</span>
                  <span className="tabular-nums text-[#D97706]">
                    R$ {wantExpenses.toFixed(2)} de R$ {idealWants.toFixed(2)} ({pctWants}%)
                  </span>
                </div>
                <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pctWants <= 30 ? 'bg-[#D97706]' : 'bg-[#DC2626]'
                    }`}
                    style={{ width: `${Math.min(100, pctWants)}%` }}
                  />
                </div>
              </div>

              {/* 20% Futuro / Metas */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs font-bold">
                  <span className="text-[#8C581F]">Futuro e metas · pelo menos 20%</span>
                  <span className="tabular-nums text-[#8C581F]">
                    R$ {Math.max(0, netBalance).toFixed(2)} de R$ {idealSavings.toFixed(2)} (
                    {pctSavings}%)
                  </span>
                </div>
                <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pctSavings >= 20 ? 'bg-[#8C581F]' : 'bg-[#FBBF24]'
                    }`}
                    style={{ width: `${Math.min(100, pctSavings)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Mascot Real-time Advice */}
            <div className="mt-4 p-4 rounded-2xl bg-[#E8F3EB] border border-[#BEDEC6] flex items-start gap-3.5">
              <div className="w-10 h-10 shrink-0 bg-white/90 rounded-xl p-0.5 border border-[#CDE5D3] flex items-center justify-center">
                <MascotMalotinho size="sm" animate={false} className="w-full h-full" />
              </div>
              <div className="text-xs text-[#144222]">
                <p className="font-bold text-sm">Conselho do Malotinho:</p>
                <p className="mt-0.5 leading-relaxed">
                  {netBalance < 0
                    ? 'Opa, o sinal ficou vermelho! Seus gastos estão maiores do que os ganhos. Dê uma olhada na aba "Gastos" e corte itens variáveis de lazer para voltar ao azul.'
                    : pctWants > 30
                    ? `Seus desejos estão em ${pctWants}%, um pouco acima do teto de 30%. Segurar compras por impulso na cantina vai te fazer alcançar suas metas muito mais rápido!`
                    : pctSavings >= 20
                    ? `Sensacional! Você está guardando ${pctSavings}% da sua renda. Esse dinheiro livre de R$ ${netBalance.toFixed(2)} já pode ser depositado direto em uma das suas metas abaixo!`
                    : 'Bom equilíbrio! Tente manter os gastos controlados para conseguir guardar pelo menos 20% todo mês.'}
                </p>
              </div>
            </div>
          </div>

          {/* Gráfico 4: Progresso Visual de Todas as Metas */}
          <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F5EFE4] pb-3">
              <div className="min-w-0">
                <h3 className="font-extrabold text-base sm:text-lg text-[#2D2721]">
                  Progresso das Metas & Sonhos
                </h3>
                <p className="text-xs text-[#8C7A68]">
                  Quanto falta para comprar cada item com o seu ritmo atual de economia.
                </p>
              </div>
              <button
                onClick={() => setShowGoalModal(true)}
                className="text-xs font-bold text-[#8C581F] bg-[#FAF3D8] hover:bg-[#F3E8C0] px-3 py-1.5 rounded-xl border border-[#E8D4A2] transition-colors cursor-pointer shrink-0"
              >
                + Nova meta
              </button>
            </div>

            <div className="space-y-4">
              {goals.length === 0 && (
                <EmptyState
                  icon={<Target size={22} />}
                  title="Nenhuma meta cadastrada ainda"
                  description="Crie a primeira meta para acompanhar o quanto falta e depositar aos poucos."
                  action={
                    <button
                      onClick={() => setShowGoalModal(true)}
                      className="py-2 px-3.5 bg-[#8C581F] hover:bg-[#704212] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      + Criar meta
                    </button>
                  }
                />
              )}
              {goals.map((goal) => {
                const pct = goalProgress(goal);
                const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
                const isComplete = goal.currentAmount >= goal.targetAmount;

                return (
                  <div key={goal.id} className="p-3.5 rounded-2xl border border-[#EAE3D2] bg-[#FFFDF9] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">🎯</span>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#2D2721] truncate">{goal.title}</p>
                          <span className="text-[11px] text-[#8C7A68] block truncate">
                            {goal.category} · {goal.type === 'fixa' ? 'Meta fixa' : 'Meta variável'}{' '}
                            · {goal.deadlineMonths}{' '}
                            {goal.deadlineMonths === 1 ? 'mês' : 'meses'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-extrabold text-sm text-[#8C581F] tabular-nums">
                          R$ {goal.currentAmount.toFixed(2)} / R$ {goal.targetAmount.toFixed(2)}
                        </span>
                        <span className="block text-[11px] font-bold text-[#235836]">
                          {pct}% guardado
                        </span>
                      </div>
                    </div>

                    {/* Barra de progresso */}
                    <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#8C581F] to-[#D97706] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-[#8C7A68] pt-0.5">
                      <span>
                        {isComplete ? '🎉 Meta atingida!' : `Faltam R$ ${remaining.toFixed(2)}`}
                      </span>
                      <button
                        onClick={() => {
                          setDepositModalGoal(goal);
                          setDepositAmount('15');
                        }}
                        className="text-[#235836] font-bold hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Plus size={12} /> Guardar dinheiro nesta meta
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: GANHOS (FIXOS & VARIÁVEIS)                         */}
      {/* ========================================================= */}
      {activeTab === 'ganhos' && (
        <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F5EFE4] pb-3">
            <div className="min-w-0">
              <h3 className="font-extrabold text-base sm:text-lg text-[#2D2721]">
                Entradas e ganhos
              </h3>
              <p className="text-xs text-[#8C7A68]">
                Cadastre sua mesada, bicos, trabalhos extras ou presentes em dinheiro.
              </p>
            </div>
            <button
              onClick={() => setShowIncomeModal(true)}
              className="py-2 px-3.5 bg-[#235836] hover:bg-[#1A4529] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus size={14} /> Novo ganho
            </button>
          </div>

          <div className="space-y-2.5">
            {incomes.length === 0 && (
              <EmptyState
                icon={<TrendingUp size={22} />}
                title="Nenhum ganho registrado"
                description="Cadastre sua mesada, bicos, trabalhos extras ou presentes em dinheiro para o cálculo da renda."
                action={
                  <button
                    onClick={() => setShowIncomeModal(true)}
                    className="py-2 px-3.5 bg-[#235836] hover:bg-[#1A4529] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    + Novo ganho
                  </button>
                }
              />
            )}
            {incomes.map((inc) => (
              <div
                key={inc.id}
                className="p-3.5 rounded-2xl border border-[#EAE3D2] hover:border-[#BEDEC6] bg-[#FFFDF9] flex items-center justify-between gap-2 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center font-bold text-xs ${
                      inc.type === 'fixo' ? 'bg-[#E8F3EB] text-[#235836]' : 'bg-[#FFF9EE] text-[#D97706]'
                    }`}
                  >
                    {inc.type === 'fixo' ? 'FIX' : 'VAR'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#2D2721] truncate">{inc.title}</p>
                    <span className="text-[11px] text-[#8C7A68] block truncate">
                      {inc.category} · {inc.type === 'fixo' ? 'Ganho fixo mensal' : 'Ganho variável'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm sm:text-base font-extrabold text-[#235836] tabular-nums whitespace-nowrap">
                    + R$ {inc.amount.toFixed(2)}
                  </span>
                  <button
                    onClick={() => deleteIncome(inc.id)}
                    title="Excluir ganho"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: GASTOS (FIXOS & VARIÁVEIS)                         */}
      {/* ========================================================= */}
      {activeTab === 'gastos' && (
        <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F5EFE4] pb-3">
            <div className="min-w-0">
              <h3 className="font-extrabold text-base sm:text-lg text-[#2D2721]">
                Gastos e despesas
              </h3>
              <p className="text-xs text-[#8C7A68]">
                Separe o que é gasto essencial (necessidade) do que é lazer ou lanches (desejo).
              </p>
            </div>
            <button
              onClick={() => setShowExpenseModal(true)}
              className="py-2 px-3.5 bg-[#B33D26] hover:bg-[#99311E] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus size={14} /> Novo gasto
            </button>
          </div>

          <div className="space-y-2.5">
            {expenses.length === 0 && (
              <EmptyState
                icon={<TrendingDown size={22} />}
                title="Nenhum gasto registrado"
                description="Separe o que é essencial do que é lazer. Só assim o termômetro 50-30-20 começa a fazer sentido."
                action={
                  <button
                    onClick={() => setShowExpenseModal(true)}
                    className="py-2 px-3.5 bg-[#B33D26] hover:bg-[#99311E] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    + Novo gasto
                  </button>
                }
              />
            )}
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-2xl border border-[#EAE3D2] hover:border-[#FCD2C0] bg-[#FFFDF9] flex items-center justify-between gap-2 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center font-bold text-xs ${
                      exp.type === 'fixo' ? 'bg-[#F2ECE0] text-[#6E5A44]' : 'bg-[#FFF3EE] text-[#B33D26]'
                    }`}
                  >
                    {exp.type === 'fixo' ? 'FIX' : 'VAR'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#2D2721] truncate">{exp.title}</p>
                    <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#8C7A68]">
                      <span>{exp.category}</span>
                      <span>·</span>
                      <span
                        className={`font-semibold ${
                          exp.ruleCategory === 'necessidade' ? 'text-[#235836]' : 'text-[#D97706]'
                        }`}
                      >
                        {exp.ruleCategory === 'necessidade' ? 'Necessidade (50%)' : 'Desejo (30%)'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm sm:text-base font-extrabold text-[#B33D26] tabular-nums whitespace-nowrap">
                    - R$ {exp.amount.toFixed(2)}
                  </span>
                  <button
                    onClick={() => deleteExpense(exp.id)}
                    title="Excluir gasto"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: METAS & OBJETIVOS                                   */}
      {/* ========================================================= */}
      {activeTab === 'metas' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-extrabold text-base sm:text-lg text-[#2D2721]">
                Coisas que você quer conquistar
              </h3>
              <p className="text-xs text-[#8C7A68]">
                Quem tem meta clara não desperdiça moedinhas com bobagem.
              </p>
            </div>
            <button
              onClick={() => setShowGoalModal(true)}
              className="py-2 px-3.5 bg-[#8C581F] hover:bg-[#704212] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus size={14} /> Nova meta
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {goals.length === 0 && (
              <div className="sm:col-span-2">
                <EmptyState
                  icon={<Target size={22} />}
                  title="Sua lista de metas está vazia"
                  description="Quem tem meta clara não desperdiça moedinhas com bobagem. Comece com um objetivo simples."
                  action={
                    <button
                      onClick={() => setShowGoalModal(true)}
                      className="py-2 px-3.5 bg-[#8C581F] hover:bg-[#704212] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      + Criar meta
                    </button>
                  }
                />
              </div>
            )}
            {goals.map((goal) => {
              const pct = goalProgress(goal);
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
              const isComplete = goal.currentAmount >= goal.targetAmount;

              return (
                <div
                  key={goal.id}
                  className="bg-white border border-[#EAE3D2] rounded-3xl p-5 flex flex-col justify-between shadow-xs space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="text-xs font-bold text-[#8C581F] bg-[#FAF3D8] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                          {goal.category}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full border whitespace-nowrap ${
                            goal.type === 'fixa'
                              ? 'bg-[#E8F3EB] text-[#235836] border-[#BEDEC6]'
                              : 'bg-[#F0F7FF] text-[#1E40AF] border-[#BFDBFE]'
                          }`}
                        >
                          {goal.type === 'fixa' ? 'Fixa' : 'Variável'}
                        </span>
                      </div>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        title="Excluir meta"
                        className="text-slate-300 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <h4 className="font-extrabold text-base text-[#2D2721] mt-2">{goal.title}</h4>
                    <p className="text-xs text-[#8C7A68]">
                      Prazo estimado: {goal.deadlineMonths}{' '}
                      {goal.deadlineMonths === 1 ? 'mês' : 'meses'}
                    </p>

                    <div className="mt-3 flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-bold text-[#2D2721]">
                        R$ {goal.currentAmount.toFixed(2)}
                      </span>
                      <span className="text-[#8C7A68]">Alvo: R$ {goal.targetAmount.toFixed(2)}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-3 w-full bg-[#EAE3D2] rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full bg-[#235836] rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap justify-between items-center gap-x-2 gap-y-1 text-[11px] text-[#8C7A68] mt-1">
                      <span>{pct}% guardado</span>
                      <span className="font-bold text-[#235836]">
                        {isComplete ? 'Meta atingida! 🎉' : `Faltam R$ ${remaining.toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setDepositModalGoal(goal);
                      setDepositAmount('20');
                    }}
                    className="w-full py-2.5 px-4 bg-[#FAF3D8] hover:bg-[#F2E5BA] text-[#8C581F] font-bold text-xs rounded-xl border border-[#E8D4A2] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={14} /> Guardar dinheiro nesta meta
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Opção de limpar o orçamento, com confirmação antes de apagar */}
      <div className="text-center pt-2">
        {confirmReset ? (
          <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-[#8C7A68]">
              Isso apaga ganhos, gastos e metas deste perfil. Deseja continuar?
            </span>
            <button
              onClick={() => void handleConfirmReset()}
              disabled={isSaving}
              className="py-1.5 px-3 bg-[#B33D26] hover:bg-[#99311E] text-white font-bold rounded-lg cursor-pointer disabled:opacity-60"
            >
              Sim, limpar tudo
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="py-1.5 px-3 bg-[#F2ECE0] text-[#6E5A44] font-bold rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            className="text-xs text-[#8C7A68] hover:text-[#2D2721] inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw size={12} />
            Limpar orçamento e começar do zero
          </button>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: ADICIONAR NOVO GANHO                             */}
      {/* ========================================================= */}
      {showIncomeModal && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
          <div className="m-auto bg-white border border-[#EAE3D2] rounded-3xl p-4 sm:p-6 max-w-sm w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F5EFE4] pb-2">
              <h3 className="font-bold text-base text-[#2D2721] flex items-center gap-1.5">
                <TrendingUp size={18} className="text-[#235836]" /> Novo ganho
              </h3>
              <button
                onClick={() => setShowIncomeModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateIncome} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#2D2721] mb-1">Descrição</label>
                <input
                  type="text"
                  placeholder="Descrição do ganho"
                  value={newIncomeTitle}
                  onChange={(e) => setNewIncomeTitle(e.target.value)}
                  onBlur={() => markTouched('incomeTitle')}
                  aria-invalid={Boolean(incomeTitleError) && Boolean(touched.incomeTitle)}
                  maxLength={60}
                  className={fieldClass(
                    Boolean(incomeTitleError) && Boolean(touched.incomeTitle),
                    'focus:border-[#235836]'
                  )}
                />
                {incomeTitleError && touched.incomeTitle && (
                  <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">{incomeTitleError}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-[#2D2721] mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={newIncomeAmount}
                  onChange={(e) => setNewIncomeAmount(e.target.value)}
                  onBlur={() => markTouched('incomeAmount')}
                  aria-invalid={Boolean(incomeAmountError) && Boolean(touched.incomeAmount)}
                  className={fieldClass(
                    Boolean(incomeAmountError) && Boolean(touched.incomeAmount),
                    'focus:border-[#235836]'
                  )}
                />
                {incomeAmountError && touched.incomeAmount && (
                  <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">{incomeAmountError}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Tipo</label>
                  <select
                    value={newIncomeType}
                    onChange={(e) => setNewIncomeType(e.target.value as IncomeType)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:outline-none text-xs"
                  >
                    <option value="fixo">Fixo (Todo mês)</option>
                    <option value="variavel">Variável (Às vezes)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Categoria</label>
                  <select
                    value={newIncomeCategory}
                    onChange={(e) => setNewIncomeCategory(e.target.value as IncomeItem['category'])}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:outline-none text-xs"
                  >
                    <option value="Mesada">Mesada</option>
                    <option value="Trabalho / Bico">Trabalho / Bico</option>
                    <option value="Presente">Presente</option>
                    <option value="Venda / Desapego">Venda / Desapego</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[#E8D4A2] bg-[#FFF9EE] p-3 space-y-1">
                <p className="font-bold text-[#8C581F]">
                  Regra 50-30-20 com renda de R$ {projectedIncome.toFixed(2)}
                </p>
                <p className="text-[11px] text-[#6E5A44] leading-relaxed">
                  Necessidades até R$ {(projectedIncome * 0.5).toFixed(2)} · Desejos até R${' '}
                  {(projectedIncome * 0.3).toFixed(2)} · Futuro R${' '}
                  {(projectedIncome * 0.2).toFixed(2)}
                </p>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowIncomeModal(false)}
                  className="flex-1 py-2 px-3 bg-[#F2ECE0] text-[#6E5A44] font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!isIncomeValid || isSaving}
                  className="flex-1 py-2 px-3 bg-[#235836] hover:bg-[#1A4529] text-white font-bold rounded-xl shadow-xs disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#235836]"
                >
                  {isSaving ? 'Salvando…' : 'Salvar ganho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: ADICIONAR NOVO GASTO                             */}
      {/* ========================================================= */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
          <div className="m-auto bg-white border border-[#EAE3D2] rounded-3xl p-4 sm:p-6 max-w-sm w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F5EFE4] pb-2">
              <h3 className="font-bold text-base text-[#2D2721] flex items-center gap-1.5">
                <TrendingDown size={18} className="text-[#B33D26]" /> Novo gasto
              </h3>
              <button
                onClick={() => setShowExpenseModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#2D2721] mb-1">Descrição do gasto</label>
                <input
                  type="text"
                  placeholder="Descrição do gasto"
                  value={newExpenseTitle}
                  onChange={(e) => setNewExpenseTitle(e.target.value)}
                  onBlur={() => markTouched('expenseTitle')}
                  aria-invalid={Boolean(expenseTitleError) && Boolean(touched.expenseTitle)}
                  maxLength={60}
                  className={fieldClass(
                    Boolean(expenseTitleError) && Boolean(touched.expenseTitle),
                    'focus:border-[#B33D26]'
                  )}
                />
                {expenseTitleError && touched.expenseTitle && (
                  <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">
                    {expenseTitleError}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold text-[#2D2721] mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={newExpenseAmount}
                  onChange={(e) => setNewExpenseAmount(e.target.value)}
                  onBlur={() => markTouched('expenseAmount')}
                  aria-invalid={Boolean(expenseAmountError) && Boolean(touched.expenseAmount)}
                  className={fieldClass(
                    Boolean(expenseAmountError) && Boolean(touched.expenseAmount),
                    'focus:border-[#B33D26]'
                  )}
                />
                {expenseAmountError && touched.expenseAmount && (
                  <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">
                    {expenseAmountError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Frequência</label>
                  <select
                    value={newExpenseType}
                    onChange={(e) => setNewExpenseType(e.target.value as ExpenseType)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:outline-none text-xs"
                  >
                    <option value="fixo">Fixo (Mensal)</option>
                    <option value="variavel">Variável (Esporádico)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Classificação 50-30</label>
                  <select
                    value={newExpenseRule}
                    onChange={(e) => setNewExpenseRule(e.target.value as RuleCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:outline-none text-xs"
                  >
                    <option value="necessidade">Necessidade (50%)</option>
                    <option value="desejo">Desejo / Lazer (30%)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#2D2721] mb-1">Categoria</label>
                <select
                  value={newExpenseCategory}
                  onChange={(e) => setNewExpenseCategory(e.target.value as ExpenseItem['category'])}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:outline-none text-xs"
                >
                  <option value="Lanches & Comida">Lanches & Comida</option>
                  <option value="Transporte">Transporte</option>
                  <option value="Celular & Internet">Celular & Internet</option>
                  <option value="Jogos & Lazer">Jogos & Lazer</option>
                  <option value="Roupas">Roupas</option>
                  <option value="Estudos & Cursos">Estudos & Cursos</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div className="rounded-xl border border-[#FCD2C0] bg-[#FFF7F3] p-3 space-y-1">
                <p className="font-bold text-[#B33D26]">
                  Limite de{' '}
                  {newExpenseRule === 'necessidade' ? 'necessidades (50%)' : 'desejos (30%)'}: R${' '}
                  {typedExpenseLimit.toFixed(2)}
                </p>
                <p className="text-[11px] text-[#6E5A44] leading-relaxed">
                  Renda do mês: R$ {totalIncome.toFixed(2)} · este gasto: R${' '}
                  {typedExpense.toFixed(2)} · ainda cabe R${' '}
                  {Math.max(0, typedExpenseLimit - typedExpense).toFixed(2)} no limite
                </p>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="flex-1 py-2 px-3 bg-[#F2ECE0] text-[#6E5A44] font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!isExpenseValid || isSaving}
                  className="flex-1 py-2 px-3 bg-[#B33D26] hover:bg-[#99311E] text-white font-bold rounded-xl shadow-xs disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#B33D26]"
                >
                  {isSaving ? 'Salvando…' : 'Salvar gasto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: ADICIONAR NOVA META                              */}
      {/* ========================================================= */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
          <div className="m-auto bg-white border border-[#EAE3D2] rounded-3xl p-4 sm:p-6 max-w-sm w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F5EFE4] pb-2">
              <h3 className="font-bold text-base text-[#2D2721] flex items-center gap-1.5">
                <Target size={18} className="text-[#8C581F]" /> Nova meta
              </h3>
              <button
                onClick={() => setShowGoalModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#2D2721] mb-1">
                  O que você quer conquistar?
                </label>
                <input
                  type="text"
                  placeholder="Nome da meta"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  onBlur={() => markTouched('goalTitle')}
                  aria-invalid={Boolean(goalTitleError) && Boolean(touched.goalTitle)}
                  maxLength={60}
                  className={fieldClass(
                    Boolean(goalTitleError) && Boolean(touched.goalTitle),
                    'focus:border-[#8C581F]'
                  )}
                />
                {goalTitleError && touched.goalTitle && (
                  <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">{goalTitleError}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Preço alvo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    onBlur={() => markTouched('goalTarget')}
                    aria-invalid={Boolean(goalTargetError) && Boolean(touched.goalTarget)}
                    className={fieldClass(
                      Boolean(goalTargetError) && Boolean(touched.goalTarget),
                      'focus:border-[#8C581F]'
                    )}
                  />
                  {goalTargetError && touched.goalTarget && (
                    <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">
                      {goalTargetError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Já tenho (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={newGoalInitial}
                    onChange={(e) => setNewGoalInitial(e.target.value)}
                    onBlur={() => markTouched('goalInitial')}
                    aria-invalid={Boolean(goalInitialError) && Boolean(touched.goalInitial)}
                    className={fieldClass(
                      Boolean(goalInitialError) && Boolean(touched.goalInitial),
                      'focus:border-[#8C581F]'
                    )}
                  />
                  {goalInitialError && touched.goalInitial && (
                    <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">
                      {goalInitialError}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Prazo (meses)</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    inputMode="numeric"
                    value={newGoalMonths}
                    onChange={(e) => setNewGoalMonths(e.target.value)}
                    onBlur={() => markTouched('goalMonths')}
                    aria-invalid={Boolean(goalMonthsError) && Boolean(touched.goalMonths)}
                    className={fieldClass(
                      Boolean(goalMonthsError) && Boolean(touched.goalMonths),
                      'focus:border-[#8C581F]'
                    )}
                  />
                  {goalMonthsError && touched.goalMonths && (
                    <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">
                      {goalMonthsError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-[#2D2721] mb-1">Categoria</label>
                  <select
                    value={newGoalCategory}
                    onChange={(e) => setNewGoalCategory(e.target.value as GoalItem['category'])}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:outline-none text-xs"
                  >
                    <option value="Eletrônicos">Eletrônicos</option>
                    <option value="Roupas">Roupas</option>
                    <option value="Jogos">Jogos</option>
                    <option value="Viagem & Passeio">Viagem & Passeio</option>
                    <option value="Reserva">Reserva</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#2D2721] mb-1">Classificação da meta</label>
                <select
                  value={newGoalType}
                  onChange={(e) => setNewGoalType(e.target.value as GoalType)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#EAE3D2] focus:outline-none text-xs"
                >
                  <option value="variavel">Variável — depende do que sobrar no mês</option>
                  <option value="fixa">Fixa — guardo um valor todo mês</option>
                </select>
                <p className="mt-1 text-[11px] text-[#8C7A68] leading-snug">
                  Metas fixas entram como compromisso mensal; variáveis acompanham o saldo livre.
                </p>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowGoalModal(false)}
                  className="flex-1 py-2 px-3 bg-[#F2ECE0] text-[#6E5A44] font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!isGoalValid || isSaving}
                  className="flex-1 py-2 px-3 bg-[#8C581F] hover:bg-[#704212] text-white font-bold rounded-xl shadow-xs disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#8C581F]"
                >
                  {isSaving ? 'Salvando…' : 'Criar meta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: GUARDAR DINHEIRO NA META                         */}
      {/* ========================================================= */}
      {depositModalGoal && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
          <div className="m-auto bg-white border border-[#EAE3D2] rounded-3xl p-4 sm:p-6 max-w-sm w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto shadow-xl space-y-4">
            <div className="text-center">
              <span className="text-3xl">💰</span>
              <h3 className="font-extrabold text-base text-[#2D2721] mt-1">
                Guardar para "{depositModalGoal.title}"
              </h3>
              <p className="text-xs text-[#8C7A68]">
                Alvo: R$ {depositModalGoal.targetAmount.toFixed(2)} · já guardado: R${' '}
                {depositModalGoal.currentAmount.toFixed(2)}
              </p>
            </div>

            <form onSubmit={handleDepositSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#2D2721] mb-1">
                  Quanto você quer depositar agora? (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  inputMode="decimal"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  onBlur={() => markTouched('depositAmount')}
                  aria-invalid={Boolean(depositError) && Boolean(touched.depositAmount)}
                  className={`w-full px-3 py-2.5 rounded-xl bg-[#FFFDF9] border text-sm font-bold text-[#2D2721] focus:outline-none ${
                    depositError && touched.depositAmount
                      ? 'border-[#DC2626] focus:border-[#DC2626]'
                      : 'border-[#EAE3D2] focus:border-[#235836]'
                  }`}
                />
                {depositError && touched.depositAmount && (
                  <p className="mt-1 text-[11px] font-semibold text-[#B33D26]">{depositError}</p>
                )}
                <p className="mt-1 text-[11px] text-[#8C7A68]">
                  Falta R$ {depositRemaining.toFixed(2)} para concluir esta meta.
                </p>
              </div>

              {/* Quick suggestion buttons */}
              <div className="flex flex-wrap gap-2 justify-center">
                {['5', '10', '20', '50'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDepositAmount(val)}
                    className="py-1 px-2.5 bg-[#FAF3D8] hover:bg-[#F3E8C0] text-[#8C581F] font-bold rounded-lg border border-[#E8D4A2]"
                  >
                    +R$ {val}
                  </button>
                ))}
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setDepositModalGoal(null)}
                  className="flex-1 py-2 px-3 bg-[#F2ECE0] text-[#6E5A44] font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!isDepositValid || isSaving}
                  className="flex-1 py-2 px-3 bg-[#235836] hover:bg-[#1A4529] text-white font-bold rounded-xl shadow-xs disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#235836]"
                >
                  {isSaving ? 'Salvando…' : 'Confirmar depósito'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
