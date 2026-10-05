const toMoney = (value) => Math.round((Number(value) || 0) * 100) / 100;

export const calculateFeeSummary = ({
  tuitionFee = 0,
  transportFee = 0,
  concession = 0,
  paid = 0,
  months = 10,
}) => {
  const totalFee = toMoney(tuitionFee + transportFee);
  const feeConcession = toMoney(concession);
  const feePaid = toMoney(paid);
  const feeMonths = Math.min(12, Math.max(1, Number(months) || 10));
  const payableFee = toMoney(Math.max(0, totalFee - feeConcession));
  const balanceFee = toMoney(Math.max(0, payableFee - feePaid));
  const monthlyFee = toMoney(balanceFee / feeMonths);

  return {
    totalFee,
    payableFee,
    balanceFee,
    feeConcession,
    feePaid: Math.min(feePaid, payableFee),
    feeMonths,
    monthlyFee,
  };
};
