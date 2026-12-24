import React, { useState, useEffect, useContext } from 'react';
import { AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { LuDownload, LuPlus } from 'react-icons/lu';
import { getFunds, getFundStats, createFund } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { BarList, Button, Card, EmptyState, ErrorState, Field, AnimatedModal, Page, PageHeader, Select, Skeleton, StatRow, SubmitButton } from '../components/ui';
import { AnimatedItem, AnimatedList, Form, LoadSwap, useFirstVisit, useSave } from '../motion';
import { downloadCsv, formatDate, isAdmin, rupees } from '../utils/format';

const EMPTY_FORM = { schemeName: '', amount: '', category: 'Infrastructure', source: 'Government', description: '' };
const toBars = (rows) => (rows || []).map(({ _id, total }) => ({ label: _id, value: total }));

const FundForm = ({ onClose, onSaved }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const { status, run } = useSave();
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });

  const handleSubmit = () => run(() => createFund(formData), {
    success: 'Fund entry added successfully',
    failure: 'Failed to add fund entry',
    saved: onSaved,
    after: onClose,
  });

  return (
    <AnimatedModal title="Add fund entry" onClose={onClose}>
      <Form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Scheme or grant name"><input type="text" className="input" required {...bind('schemeName')} /></Field>
        <Field label="Amount (₹)"><input type="number" min="0" className="input" required {...bind('amount')} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category"><Select options={['Infrastructure', 'Education', 'Healthcare', 'Sanitation', 'Agriculture', 'Other']} {...bind('category')} /></Field>
          <Field label="Source"><Select options={['Government', 'State', 'Central', 'Donation']} {...bind('source')} /></Field>
        </div>
        <Field label="Description (optional)"><textarea className="input" rows="3" {...bind('description')} /></Field>
        <div className="flex justify-end gap-3 pt-1">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <SubmitButton status={status} busyLabel="Adding">Add entry</SubmitButton>
        </div>
      </Form>
    </AnimatedModal>
  );
};

const Funds = () => {
  const { user } = useContext(AuthContext);
  const admin = isAdmin(user);
  const [funds, setFunds] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const intro = useFirstVisit('funds');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadAll(); }, []);

  const loadFunds = async () => {
    try {
      const { data } = await getFunds();
      setFunds(data);
      setFailed(false);
    } catch (error) {
      toast.error('Failed to load funds');
      setFailed(true);
    }
  };

  const loadStats = async () => {
    try {
      const { data } = await getFundStats();
      setStats(data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadAll = async () => {
    await Promise.all([loadFunds(), loadStats()]);
    setLoading(false);
  };

  const exportEntries = () => downloadCsv('gramsathi-fund-entries.csv', [
    ['Scheme', 'Category', 'Source', 'Amount (INR)', 'Date', 'Description'],
    ...funds.map((fund) => [fund.schemeName, fund.category, fund.source, fund.amount, formatDate(fund.date), fund.description]),
  ]);

  const addButton = admin && <Button onClick={() => setShowForm(true)}><LuPlus className="text-lg" />Add fund entry</Button>;

  return (
    <Page>
      <PageHeader title="Funds" description="Money received by the panchayat and what has been spent on projects." action={addButton} />

      <StatRow
        loading={loading}
        intro={intro}
        items={[
          { label: 'Received', value: stats.totalReceived, format: rupees, dot: 'bg-neel-500' },
          { label: 'Spent on projects', value: stats.totalSpent, format: rupees, dot: 'bg-sarson-400' },
          { label: 'Balance', value: stats.balance, format: rupees, dot: 'bg-dhaan-500' },
        ]}
      />

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        {[['By category', stats.categoryWise], ['By source', stats.sourceWise]].map(([title, rows]) => (
          <Card key={title} title={title}>
            <LoadSwap loading={loading} skeleton={<div className="space-y-5">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-8" />)}</div>}>
              <BarList data={toBars(rows)} format={rupees} intro={intro} empty="No fund entries yet." />
            </LoadSwap>
          </Card>
        ))}
      </div>

      {failed && !funds.length ? <ErrorState what="funds" onRetry={loadAll} /> : !loading && !funds.length ? (
        <EmptyState art="funds" title="No fund entries yet" action={addButton}>Grants and donations will be listed here once they are recorded.</EmptyState>
      ) : (
        <Card
          title="Fund entries"
          bodyClass=""
          action={funds.length > 0 && <Button variant="quiet" size="sm" onClick={exportEntries} className="-mr-2"><LuDownload className="text-base" />Export</Button>}
        >
          <LoadSwap loading={loading} skeleton={<div className="space-y-5 px-6 py-5">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-8" />)}</div>}>
            <table className="hidden w-full text-left sm:table">
              <thead className="text-sm text-ink-500">
                <tr className="[&>th]:px-6 [&>th]:py-3 [&>th]:font-medium">
                  <th scope="col">Scheme</th><th scope="col">Category</th><th scope="col">Source</th><th scope="col">Date</th><th scope="col" className="text-right">Amount</th>
                </tr>
              </thead>
              <AnimatedList as="tbody" items={funds} pop={false}>
                {funds.map((fund, index) => (
                  <AnimatedItem as="tr" key={fund._id} index={index} className="border-t border-ink-100 [&>td]:px-6 [&>td]:py-3.5">
                    <td className="font-semibold">{fund.schemeName}</td>
                    <td className="text-ink-600">{fund.category}</td>
                    <td className="text-ink-600">{fund.source}</td>
                    <td className="whitespace-nowrap text-ink-600">{formatDate(fund.date)}</td>
                    <td className="text-right font-bold tabular-nums">{rupees(fund.amount)}</td>
                  </AnimatedItem>
                ))}
              </AnimatedList>
            </table>
            <AnimatedList as="ul" items={funds} className="divide-y divide-ink-100 sm:hidden">
              {funds.map((fund, index) => (
                <AnimatedItem as="li" key={fund._id} index={index} className="flex justify-between gap-4 px-5 py-3.5">
                  <div>
                    <p className="font-semibold leading-snug">{fund.schemeName}</p>
                    <p className="mt-0.5 text-[13px] text-ink-500">{fund.category}, {fund.source}, {formatDate(fund.date)}</p>
                  </div>
                  <p className="font-bold tabular-nums">{rupees(fund.amount)}</p>
                </AnimatedItem>
              ))}
            </AnimatedList>
          </LoadSwap>
        </Card>
      )}

      <AnimatePresence>
        {showForm && <FundForm onClose={() => setShowForm(false)} onSaved={loadAll} />}
      </AnimatePresence>
    </Page>
  );
};

export default Funds;
