import React, { useState } from 'react';

interface DepositPageProps {
  lang?: 'ar' | 'en';
  currencyLabel?: string;
  onSubmitDeposit?: (payload: {
    amount: number;
    method: string;
    reference: string;
    receiptName?: string;
  }) => void;
}

export const DepositPage: React.FC<DepositPageProps> = ({
  lang = 'ar',
  currencyLabel = 'دج',
  onSubmitDeposit,
}) => {
  const isAr = lang === 'ar';
  const [amount, setAmount] = useState<string>('500');
  const [method, setMethod] = useState<string>('BaridiMob');
  const [reference, setReference] = useState<string>('');
  const [receiptName, setReceiptName] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const presets = ['500', '1000', '5000', '10000'];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setReceiptName(file ? file.name : '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    onSubmitDeposit?.({
      amount: numericAmount,
      method,
      reference: reference.trim(),
      receiptName,
    });

    setSubmitted(true);
    setReference('');
  };

  return (
    <section
      dir={isAr ? 'rtl' : 'ltr'}
      className="space-y-5 rounded-2xl border border-amber-500/30 bg-zinc-950 p-5 text-zinc-100"
    >
      <div className="border-b border-zinc-800 pb-4">
        <p className="text-xs text-amber-400">
          {isAr ? 'شحن الحساب' : 'Account Top-Up'}
        </p>
        <h2 className="text-xl font-bold text-white">
          {isAr ? 'صفحة الإيداع' : 'Deposit Page'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-xs text-zinc-400">
            {isAr ? 'اختيار مبلغ سريع' : 'Quick Amounts'}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                  amount === preset
                    ? 'border-amber-400 bg-amber-500 text-black'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-amber-400/50'
                }`}
              >
                {preset} {currencyLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-400">
              {isAr ? 'المبلغ' : 'Amount'}
            </label>
            <input
              type="number"
              min="1"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">
              {isAr ? 'وسيلة الدفع' : 'Payment Method'}
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            >
              <option value="BaridiMob">BaridiMob</option>
              <option value="CCP">CCP</option>
              <option value="Manual Transfer">
                {isAr ? 'تحويل يدوي' : 'Manual Transfer'}
              </option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-400">
            {isAr ? 'رقم العملية / المرجع' : 'Transaction Reference'}
          </label>
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder={isAr ? 'أدخل مرجع التحويل' : 'Enter transfer reference'}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-400">
            {isAr ? 'إرفاق إيصال الدفع' : 'Upload Receipt'}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full rounded-xl border border-dashed border-zinc-700 bg-zinc-900/70 p-2.5 text-xs text-zinc-300"
          />
          {receiptName && (
            <p className="mt-1 text-xs text-amber-300">{receiptName}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-400"
        >
          {isAr ? 'إرسال طلب الإيداع' : 'Submit Deposit'}
        </button>
      </form>

      {submitted && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          {isAr
            ? 'تم تسجيل طلب الإيداع محلياً بانتظار التحقق والمزامنة.'
            : 'Deposit request recorded locally pending verification and sync.'}
        </p>
      )}
    </section>
  );
};

export default DepositPage;
