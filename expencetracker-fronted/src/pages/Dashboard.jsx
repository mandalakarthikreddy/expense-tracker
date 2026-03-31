import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogOut, Plus, RefreshCw, Wallet, TrendingUp, Sparkles, X, Trash2 } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState(null);
  const [insight, setInsight] = useState('');
  const [loadingInsight, setLoadingInsight] = useState(false);
  
  // Modals state
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  
  // Forms state
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '', category: 'Food' });
  const [budgetForm, setBudgetForm] = useState({ amount: '' });
  
  const navigate = useNavigate();
  
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    
    fetchData(parsedUser.id);
  }, [navigate]);
  
  const fetchData = async (userId) => {
    try {
      const expenseRes = await axios.get(`${API_URL}/api/expenses/user/${userId}/monthly?year=${currentYear}&month=${currentMonth}`);
      setExpenses(expenseRes.data);
      
      const budgetRes = await axios.get(`${API_URL}/api/budgets/user/${userId}`);
      // Find current month budget manually
      const currentBudget = budgetRes.data.find(b => b.month === currentMonth && b.year === currentYear);
      setBudget(currentBudget || null);
      
      generateInsight(userId);
    } catch (err) {
      console.error('Error fetching data', err);
      if (err.response && err.response.status === 400) {
          handleLogout();
      }
    }
  };
  
  const generateInsight = async (userId) => {
    setLoadingInsight(true);
    try {
      const res = await axios.get(`${API_URL}/api/ai/insights/user/${userId}?year=${currentYear}&month=${currentMonth}`);
      setInsight(res.data.insight);
    } catch (err) {
      console.error('Error fetching insight', err);
    } finally {
      setLoadingInsight(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/expenses`, {
        title: expenseForm.title,
        amount: parseFloat(expenseForm.amount),
        category: expenseForm.category,
        date: new Date().toISOString().split('T')[0],
        userId: user.id
      });
      setShowExpenseModal(false);
      setExpenseForm({ title: '', amount: '', category: 'Food' });
      fetchData(user.id);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 400 && err.response.data === "User not found") {
         alert("Your session expired because the server restarted. Please logout and login again.");
         handleLogout();
      } else {
         alert("Error saving expense: " + (err.response?.data || err.message));
      }
    }
  };

  const handleSetBudget = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/budgets`, {
        month: currentMonth,
        year: currentYear,
        amount: parseFloat(budgetForm.amount),
        userId: user.id
      });
      setShowBudgetModal(false);
      setBudgetForm({ amount: '' });
      fetchData(user.id);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 400 && err.response.data === "User not found") {
         alert("Your session expired because the server restarted. Please logout and login again.");
         handleLogout();
      } else {
         alert("Error saving budget: " + (err.response?.data || err.message));
      }
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/expenses/${id}`);
      fetchData(user.id);
    } catch (err) {
      console.error('Error deleting expense', err);
    }
  };

  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const budgetAmount = budget ? budget.amount : 0;
  const progressPercentage = budgetAmount > 0 ? Math.min((totalSpent / budgetAmount) * 100, 100) : 0;
  
  let progressColor = 'var(--accent-color)';
  if (progressPercentage >= 100) progressColor = 'var(--danger-color)';
  else if (progressPercentage >= 80) progressColor = '#f59e0b'; // warning orange
  if (!user) return null;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Welcome back, {user.username}!</h2>
          <p style={{ color: 'var(--text-muted)' }}>Here's your financial overview for this month.</p>
        </div>
        <button onClick={handleLogout} className="btn" style={{ backgroundColor: 'transparent', color: 'var(--text-muted)' }}>
          <LogOut size={20} style={{ marginRight: '8px' }} />
          Logout
        </button>
      </div>

      <div className="dashboard-grid">
        <div className="main-content">
          <div className="card" style={{ marginBottom: '2rem' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="card-title" style={{ marginBottom: 0 }}>
                <TrendingUp size={20} color="var(--primary-color)" />
                Monthly Spending
              </h3>
              <div className="flex gap-2">
                <button onClick={() => setShowBudgetModal(true)} className="btn" style={{ padding: '0.5rem 1rem', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}>
                  <Wallet size={16} style={{ marginRight: '8px' }} />
                  Set Budget
                </button>
                <button onClick={() => setShowExpenseModal(true)} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                  <Plus size={16} style={{ marginRight: '8px' }} />
                  Add Expense
                </button>
              </div>
            </div>
            
            <div className="flex" style={{ gap: '2rem', padding: '1rem 0' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Spent</p>
                <p className="stat-value">${totalSpent.toFixed(2)}</p>
              </div>
              <div style={{ height: '100%', width: '1px', backgroundColor: 'var(--border-color)' }}></div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Monthly Budget</p>
                <p className="stat-value" style={{ color: 'var(--accent-color)' }}>
                  {budgetAmount > 0 ? `$${budgetAmount.toFixed(2)}` : 'Not set'}
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            {budgetAmount > 0 && (
              <div className="budget-progress-container" style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>
                <div className="flex justify-between" style={{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Budget Used</span>
                  <span style={{ color: progressPercentage >= 100 ? 'var(--danger-color)' : 'var(--text-main)', fontWeight: '500' }}>
                    {progressPercentage.toFixed(1)}%
                  </span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${progressPercentage}%`, 
                    backgroundColor: progressColor,
                    transition: 'width 0.5s ease-out, background-color 0.3s'
                  }}></div>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="card-title">Recent Expenses</h3>
            {expenses.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No expenses recorded this month yet.</p>
            ) : (
              <ul className="expense-list">
                {expenses.map((expense) => (
                  <li key={expense.id} className="expense-item">
                    <div className="expense-info">
                      <h4>{expense.title}</h4>
                      <span className="expense-category">{expense.category} • {expense.date}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="expense-amount">
                        ${expense.amount.toFixed(2)}
                      </div>
                      <button 
                        onClick={() => handleDeleteExpense(expense.id)}
                        title="Delete expense"
                        style={{ color: 'var(--text-muted)', background: 'none', border: 'none', padding: '4px', cursor: 'pointer', transition: 'color 0.2s' }}
                        onMouseOver={(e) => e.currentTarget.style.color = 'var(--danger-color)'}
                        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="sidebar">
          <div className="card ai-insight">
            <h3 className="card-title" style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="var(--primary-color)" />
              AI Insight
            </h3>
            {loadingInsight ? (
              <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <RefreshCw size={16} className="spin" />
                Analyzing spending...
              </div>
            ) : (
              <div style={{ whiteSpace: 'pre-line' }}>
                {insight || 'Could not generate insight.'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div className="glass-modal">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowExpenseModal(false)}>
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '1.5rem' }}>Add New Expense</h2>
            <form onSubmit={handleAddExpense}>
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={expenseForm.title}
                  onChange={(e) => setExpenseForm({...expenseForm, title: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Amount ($)</label>
                <input 
                  type="number"
                  step="0.01" 
                  className="form-control" 
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({...expenseForm, amount: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select 
                  className="form-control"
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({...expenseForm, category: e.target.value})}
                >
                  <option value="Food">Food & Dining</option>
                  <option value="Transport">Transportation</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Bills">Bills & Utilities</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>Add Expense</button>
            </form>
          </div>
        </div>
      )}

      {/* Set Budget Modal */}
      {showBudgetModal && (
        <div className="glass-modal">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowBudgetModal(false)}>
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '1.5rem' }}>Set Monthly Budget</h2>
            <form onSubmit={handleSetBudget}>
              <div className="form-group">
                <label>Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="form-control" 
                  value={budgetForm.amount}
                  onChange={(e) => setBudgetForm({...budgetForm, amount: e.target.value})}
                  required 
                />
              </div>
              <button type="submit" className="btn btn-success" style={{ marginTop: '1rem', width: '100%' }}>Save Budget</button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
