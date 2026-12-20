import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ApolloClient, ApolloProvider, InMemoryCache, useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION, DASHBOARD, SAVE_ACCOUNT } from './graphql/operations';
import './style.css';

const apollo = new ApolloClient({ uri: '/graphql', cache: new InMemoryCache() });
const currency = new Intl.NumberFormat('fr', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Intl.DateTimeFormat('sv-SE').format(new Date());

function CreateCompte() {
  const [create, state] = useMutation(SAVE_ACCOUNT, { refetchQueries: [DASHBOARD], awaitRefetchQueries: true });
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    try {
      await create({ variables: { account: {
        solde: Number(fields.get('solde')), type: fields.get('type'), dateCreation: fields.get('dateCreation'),
      } } });
      form.reset();
    } catch {
      // Apollo exposes the message to the form.
    }
  }
  return <section><h2 className="mb-3 text-lg font-semibold">Nouveau compte</h2>
    <form onSubmit={submit} className="grid gap-3">
      <label>Solde initial<input required type="number" min="0" step="0.01" name="solde" /></label>
      <label>Type du compte<select name="type"><option value="COURANT">Courant</option><option value="EPARGNE">Épargne</option></select></label>
      <label>Date de création<input required type="date" defaultValue={today()} name="dateCreation" /></label>
      <button disabled={state.loading}>Créer le compte</button>
      {state.error && <p role="alert">{state.error.message}</p>}
    </form>
  </section>;
}

function TransactionForm({ accounts }) {
  const [create, state] = useMutation(ADD_TRANSACTION, { refetchQueries: [DASHBOARD], awaitRefetchQueries: true });
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    try {
      await create({ variables: { transaction: {
        compteId: fields.get('compteId'), montant: Number(fields.get('montant')),
        type: fields.get('type'), date: fields.get('date'),
      } } });
      form.reset();
    } catch {
      // Apollo exposes the message to the form.
    }
  }
  return <section><h2 className="mb-3 text-lg font-semibold">Nouvelle transaction</h2>
    <form onSubmit={submit} className="grid gap-3">
      <label>Compte<select name="compteId" required>
        <option value="">Sélectionner un compte</option>
        {accounts.map(account => <option key={account.id} value={account.id}>{account.id} · {account.type}</option>)}
      </select></label>
      <label>Montant<input required type="number" min="0.01" step="0.01" name="montant" /></label>
      <label>Opération<select name="type"><option value="DEPOT">Dépôt</option><option value="RETRAIT">Retrait</option></select></label>
      <label>Date d’opération<input required type="date" defaultValue={today()} name="date" /></label>
      <button disabled={state.loading || accounts.length === 0}>Valider la transaction</button>
      {state.error && <p role="alert">{state.error.message}</p>}
    </form>
  </section>;
}

function CompteList({ accounts, selected, onSelect }) {
  return <section className="overflow-auto">
    <h2 className="mb-3 text-lg font-semibold">Comptes</h2>
    {accounts.length === 0 ? <p>Aucun compte.</p> :
      <table className="w-full"><thead><tr><th>Compte</th><th>Type</th><th>Solde</th><th>Création</th></tr></thead>
        <tbody>{accounts.map(account => <tr key={account.id} className={selected === account.id ? 'bg-sky-50' : ''}>
          <th><button className="px-2 py-1" onClick={() => onSelect(selected === account.id ? '' : account.id)}
            aria-pressed={selected === account.id}>{account.id}</button></th>
          <td>{account.type}</td><td>{currency.format(account.solde)}</td><td>{account.dateCreation}</td>
        </tr>)}</tbody>
      </table>}
  </section>;
}

function TransactionList({ transactions, selected, clear }) {
  const visible = selected ? transactions.filter(row => row.compte?.id === selected) : transactions;
  return <section className="overflow-auto">
    <h2 className="mb-3 text-lg font-semibold">Historique{selected && ` du compte ${selected}`}</h2>
    {selected && <button className="mb-2" onClick={clear}>Afficher tous les comptes</button>}
    {visible.length === 0 ? <p>Aucune transaction.</p> :
      <table className="w-full"><thead><tr><th>Compte</th><th>Type</th><th>Montant</th><th>Date</th></tr></thead>
        <tbody>{visible.map(row => <tr key={row.id}>
          <td>{row.compte?.id}</td><td>{row.type}</td><td>{currency.format(row.montant)}</td><td>{row.date}</td>
        </tr>)}</tbody>
      </table>}
  </section>;
}

function App() {
  const [account, setAccount] = useState('');
  const { loading, error, data, refetch } = useQuery(DASHBOARD);
  const accounts = data?.allComptes?.filter(Boolean) ?? [];
  return <main className="mx-auto max-w-6xl space-y-4 p-4 md:p-8">
    <h1 className="text-2xl font-semibold">Banque GraphQL</h1>
    {loading && <p role="status">Chargement…</p>}
    {error && <p role="alert">{error.message} <button onClick={() => refetch()}>Réessayer</button></p>}
    <dl className="grid gap-3 sm:grid-cols-3">
      <div><dt>Comptes</dt><dd>{data?.totalSolde?.count ?? 0}</dd></div>
      <div><dt>Total des soldes</dt><dd>{currency.format(data?.totalSolde?.sum ?? 0)}</dd></div>
      <div><dt>Transactions</dt><dd>{data?.transactionStats?.count ?? 0}</dd></div>
    </dl>
    <div className="grid gap-4 md:grid-cols-2"><CreateCompte /><TransactionForm accounts={accounts} /></div>
    <CompteList accounts={accounts} selected={account} onSelect={setAccount} />
    <TransactionList transactions={data?.allTransactions?.filter(Boolean) ?? []} selected={account} clear={() => setAccount('')} />
  </main>;
}

createRoot(document.getElementById('root')).render(<ApolloProvider client={apollo}><App /></ApolloProvider>);
