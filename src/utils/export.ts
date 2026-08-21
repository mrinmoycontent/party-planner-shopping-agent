import { jsPDF } from 'jspdf';
import { PartyPlan } from '../types';

/**
 * Downloads the party shopping list as a structured CSV file
 */
export function downloadPlanAsCSV(plan: PartyPlan) {
  const headers = ['Category', 'Product / Item Name', 'Quantity', 'Estimated Price ($)', 'Is Essential', 'Reason / Usage'];
  
  const rows = plan.shoppingList.map((item) => [
    `"${item.category.replace(/"/g, '""')}"`,
    `"${item.name.replace(/"/g, '""')}"`,
    `"${item.quantity.replace(/"/g, '""')}"`,
    item.estimatedPrice.toFixed(2),
    item.isEssential ? 'Yes' : 'No',
    `"${item.reason.replace(/"/g, '""')}"`,
  ]);

  // Add Summary rows
  const summaryRows = [
    [],
    ['"--- EVENT SUMMARY ---"'],
    ['"Event Type"', `"${plan.inputs.eventType}"`],
    ['"Adults"', plan.guestCount.adults.toString()],
    ['"Children"', plan.guestCount.children.toString()],
    ['"Total Guests"', plan.guestCount.total.toString()],
    ['"Duration"', `${plan.inputs.durationHours} hours`],
    ['"Total Budget"', `$${plan.budget.toFixed(2)}`],
    ['"Estimated Total"', `$${plan.estimatedTotal.toFixed(2)}`],
    ['"Remaining Budget"', `$${plan.remainingBudget.toFixed(2)}`],
    ['"Cost Per Guest"', `$${plan.costPerGuest.toFixed(2)}`],
  ];

  if (plan.signatureDrink) {
    summaryRows.push(
      [],
      ['"--- SIGNATURE DRINK ---"'],
      ['"Drink Name"', `"${plan.signatureDrink.name}"`],
      ['"Type"', plan.signatureDrink.isAlcoholic ? 'Alcoholic' : 'Non-Alcoholic'],
      ['"Servings"', plan.signatureDrink.servings.toString()],
      ['"Ingredients"', `"${plan.signatureDrink.ingredients.map(i => `${i.amount} ${i.item}`).join('; ')}"`]
    );
  }

  const csvContent = [
    headers.join(','),
    ...rows.map((r) => r.join(',')),
    ...summaryRows.map((r) => r.join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${plan.inputs.eventType.replace(/[^a-zA-Z0-9]/g, '_')}_Shopping_List.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copies the entire shopping plan to clipboard in clean Markdown
 */
export async function copyPlanToClipboard(plan: PartyPlan): Promise<boolean> {
  let text = `# PARTY SHOPPING PLAN: ${plan.title}\n\n`;
  text += `**Event:** ${plan.inputs.eventType}\n`;
  text += `**Guests:** ${plan.guestCount.total} (${plan.guestCount.adults} Adults, ${plan.guestCount.children} Children)\n`;
  text += `**Duration:** ${plan.inputs.durationHours} Hours\n`;
  text += `**Budget:** $${plan.budget.toFixed(2)}\n`;
  text += `**ESTIMATED TOTAL:** $${plan.estimatedTotal.toFixed(2)}\n`;
  text += `**REMAINING BUDGET:** $${plan.remainingBudget.toFixed(2)} (Cost/guest: $${plan.costPerGuest.toFixed(2)})\n\n`;

  text += `## SHOPPING LIST\n\n`;
  
  // Group by category
  const categories = Array.from(new Set(plan.shoppingList.map((i) => i.category)));
  for (const cat of categories) {
    text += `### ${cat}\n`;
    const catItems = plan.shoppingList.filter((i) => i.category === cat);
    for (const item of catItems) {
      text += `- [ ] **${item.name}** | Qty: ${item.quantity} | Est. Price: $${item.estimatedPrice.toFixed(2)} (${item.reason})\n`;
    }
    text += `\n`;
  }

  if (plan.budgetAdjustments && plan.budgetAdjustments.length > 0) {
    text += `## BUDGET ADJUSTMENTS & COMPROMISES\n\n`;
    for (const adj of plan.budgetAdjustments) {
      text += `- **${adj.title}** (Saved ~$${adj.estimatedSavings.toFixed(2)}): ${adj.description}\n`;
    }
    text += `\n`;
  }

  if (plan.signatureDrink) {
    text += `## SIGNATURE DRINK: ${plan.signatureDrink.name} (${plan.signatureDrink.isAlcoholic ? 'Alcoholic' : 'Non-Alcoholic'})\n\n`;
    text += `*${plan.signatureDrink.description}*\n\n`;
    text += `**Ingredients (Yields ~${plan.signatureDrink.servings} Servings):**\n`;
    for (const ing of plan.signatureDrink.ingredients) {
      text += `- ${ing.amount} ${ing.item}${ing.notes ? ` (${ing.notes})` : ''}\n`;
    }
    text += `\n**Instructions:**\n`;
    plan.signatureDrink.instructions.forEach((ins, idx) => {
      text += `${idx + 1}. ${ins}\n`;
    });
    text += `\n**Glassware & Garnish:** ${plan.signatureDrink.glasswareAndGarnish}\n\n`;
  }

  if (plan.prepNotes) {
    text += `## PREPARATION NOTES\n\n`;
    text += `- **Ice Needed:** ~${plan.prepNotes.iceRequirementLbs} lbs\n`;
    text += `- **Tableware Needed:** ${plan.prepNotes.tablewareCount.plates} plates, ${plan.prepNotes.tablewareCount.cups} cups, ${plan.prepNotes.tablewareCount.napkins} napkins, ${plan.prepNotes.tablewareCount.cutlerySets} cutlery sets\n\n`;
    text += `### Timeline:\n`;
    for (const t of plan.prepNotes.timeline) {
      text += `**${t.timeframe} - ${t.title}:**\n`;
      for (const task of t.tasks) {
        text += `- ${task}\n`;
      }
      text += `\n`;
    }
  }

  text += `---\n*Generated by Party Planner Shopping Agent. All prices are realistic regional estimates.*`;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard', err);
    return false;
  }
}

/**
 * Downloads a structured PDF of the party shopping plan using jsPDF
 */
export function downloadPlanAsPDF(plan: PartyPlan) {
  const doc = new jsPDF({
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 40;

  // Header Banner
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, pageWidth, 75, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('PARTY SHOPPING PLAN', 40, 36);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on ${new Date(plan.timestamp).toLocaleDateString()} | Party Planner Shopping Agent`, 40, 56);

  y = 95;

  // Summary Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(40, y, pageWidth - 80, 65, 4, 4, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`EVENT: ${plan.inputs.eventType.toUpperCase()}`, 55, y + 20);
  doc.text(`BUDGET: $${plan.budget.toFixed(2)}`, 220, y + 20);
  doc.text(`EST. TOTAL: $${plan.estimatedTotal.toFixed(2)}`, 380, y + 20);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Guests: ${plan.guestCount.total} (${plan.guestCount.adults}A, ${plan.guestCount.children}C) | Duration: ${plan.inputs.durationHours}h`, 55, y + 42);
  doc.text(`Remaining Budget: $${plan.remainingBudget.toFixed(2)} ($${plan.costPerGuest.toFixed(2)}/guest)`, 220, y + 42);
  doc.text(`Theme: ${plan.inputs.theme || 'Standard'}`, 380, y + 42);

  y += 85;

  // Shopping List Section
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('SHOPPING LIST', 40, y);
  y += 15;

  const categories = Array.from(new Set(plan.shoppingList.map((i) => i.category)));

  for (const cat of categories) {
    if (y > 730) {
      doc.addPage();
      y = 40;
    }

    doc.setFillColor(241, 245, 249);
    doc.rect(40, y, pageWidth - 80, 20, 'F');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text(cat.toUpperCase(), 48, y + 14);
    y += 24;

    const catItems = plan.shoppingList.filter((i) => i.category === cat);
    for (const item of catItems) {
      if (y > 750) {
        doc.addPage();
        y = 40;
      }

      // Checkbox square
      doc.setDrawColor(148, 163, 184);
      doc.rect(48, y, 9, 9);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(item.name, 65, y + 8);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      const qtyText = `Qty: ${item.quantity}`;
      doc.text(qtyText, 320, y + 8);

      const priceText = `$${item.estimatedPrice.toFixed(2)}`;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(priceText, pageWidth - 90, y + 8, { align: 'right' });

      y += 16;
    }
    y += 6;
  }

  // Signature Drink on new page or next section
  if (plan.signatureDrink) {
    if (y > 620) {
      doc.addPage();
      y = 40;
    } else {
      y += 10;
    }

    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`SIGNATURE DRINK: ${plan.signatureDrink.name}`, 40, y);
    y += 16;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(plan.signatureDrink.description, 40, y);
    y += 14;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text('Ingredients:', 40, y);
    y += 12;

    doc.setFont('helvetica', 'normal');
    for (const ing of plan.signatureDrink.ingredients) {
      doc.text(`• ${ing.amount} ${ing.item}`, 50, y);
      y += 12;
    }
    y += 6;
  }

  // Budget Adjustments if any
  if (plan.budgetAdjustments && plan.budgetAdjustments.length > 0) {
    if (y > 640) {
      doc.addPage();
      y = 40;
    } else {
      y += 10;
    }

    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(185, 28, 28); // Red-700
    doc.text('BUDGET ADJUSTMENTS & COMPROMISES', 40, y);
    y += 16;

    doc.setFontSize(9);
    for (const adj of plan.budgetAdjustments) {
      if (y > 750) {
        doc.addPage();
        y = 40;
      }
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`• ${adj.title} (Savings: ~$${adj.estimatedSavings.toFixed(2)})`, 45, y);
      y += 12;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(adj.description, 55, y, { maxWidth: pageWidth - 110 });
      y += 16;
    }
  }

  // Footer on each page
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Party Planner Shopping Agent • Hard Budget Limit Guaranteed • Page ${i} of ${totalPages}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 20,
      { align: 'center' }
    );
  }

  doc.save(`${plan.inputs.eventType.replace(/[^a-zA-Z0-9]/g, '_')}_Shopping_Plan.pdf`);
}
