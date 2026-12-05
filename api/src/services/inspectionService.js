export function createInspectionService({ store, config, bps, ensureWalletAccount, getAccountBalance, postLedger, certificationPaid, notify }) {
  function certificationPaymentFor(item, user, company) {
    // Charge the configured certification fee before the admin routes the job.
    // Partner selection must not be required for the owner to submit a request.
    const certificationPrice = config.certificationPricePiasters;
    const total = certificationPrice + bps(certificationPrice, config.inspectionMarginBps);
    ensureWalletAccount(company.id);
    const balance = getAccountBalance(`WALLET:${company.id}`);
    if (balance < total) {
      const error = new Error('Add funds to your wallet to pay for this inspection.');
      error.code = 'wallet_insufficient';
      error.balance = balance;
      error.amount = total;
      throw error;
    }
    return {
      id: store.createId('payment'),
      equipmentId: item.id,
      payerCompanyId: company.id,
      kind: 'certification',
      amount: total,
      method: 'wallet',
      status: 'paid',
      paidAt: Date.now() + store.offsetMs,
      createdAt: Date.now() + store.offsetMs
    };
  }

  function recordCertificationJob(item, payment) {
    const job = {
      id: store.createId('job'),
      type: 'certification',
      equipmentId: item.id,
      status: 'pending_acceptance',
      inspectionCompanyId: null,
      basePrice: config.certificationPricePiasters,
      customerTotal: payment.amount,
      createdAt: Date.now() + store.offsetMs,
      acceptDueAt: null,
      reportDueAt: null
    };
    if (item.unitStatus === 'needs_recertification') item.unitStatus = 'recertification_pending';
    store.jobs.unshift(job);
    postLedger('certification_wallet_payment', certificationPaid(payment.amount, `WALLET:${payment.payerCompanyId}`), {
      equipmentId: item.id,
      companyId: payment.payerCompanyId,
      paymentId: payment.id
    });
    for (const admin of store.users.filter(user => user.role === 'admin')) notify(admin.id, `Certification inspection waiting for company assignment: ${item.name}`);
    return job;
  }

  return { certificationPaymentFor, recordCertificationJob };
}
