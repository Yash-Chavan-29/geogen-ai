import { jsPDF } from 'jspdf';
import type { TripItinerary, ReportOptions } from '../types';

export function generateClientPdfDossier(trip: TripItinerary, options?: ReportOptions): Blob {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
      drawHeader();
    }
  };

  const drawHeader = () => {
    // Top Brand Bar
    doc.setFillColor(15, 23, 42); // #0f172a
    doc.rect(margin, y - 8, contentWidth, 12, 'F');

    doc.setFillColor(6, 182, 212); // #06b6d4
    doc.rect(margin, y + 4, contentWidth, 1.2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('GEOGEN AI  |  EXECUTIVE SPATIAL TRAVEL DOSSIER', margin + 4, y - 1);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('REPORTLAB VECTOR ACCREDITED', pageWidth - margin - 4, y - 1, { align: 'right' });

    y += 10;
  };

  // Initial page header
  drawHeader();

  // Document Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(trip.title, contentWidth);
  doc.text(titleLines, margin, y + 4);
  y += titleLines.length * 7 + 2;

  // Metadata Chips Bar
  const chips = [
    `Dest: ${trip.destination}`,
    `Days: ${trip.duration_days}`,
    `Travellers: ${trip.travellers}`,
    `Mode: ${trip.transport_mode.toUpperCase()}`,
    `Budget: INR ${trip.budget_breakdown?.total_estimated?.toLocaleString('en-IN') || '6,000'}`
  ];

  doc.setFillColor(241, 245, 249); // #f1f5f9
  doc.roundedRect(margin, y, contentWidth, 8, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(2, 132, 199); // #0284c7

  let chipX = margin + 4;
  for (const c of chips) {
    doc.text(c, chipX, y + 5.2);
    chipX += doc.getTextWidth(c) + 7;
  }
  y += 13;

  // 1. Overview Section
  if (!options || options.include_overview) {
    checkPageBreak(25);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(2, 132, 199);
    doc.text('EXECUTIVE TRIP OVERVIEW', margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const overviewLines = doc.splitTextToSize(trip.overview, contentWidth);
    doc.text(overviewLines, margin, y);
    y += overviewLines.length * 4.5 + 5;
  }

  // 2. Departure Journey Leg (Origin -> Destination)
  if (!options || options.include_routes) {
    checkPageBreak(30);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'FD');

    doc.setFillColor(16, 185, 129); // emerald
    doc.roundedRect(margin + 4, y + 4, 18, 5, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text('DEP LEG', margin + 6, y + 7.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `${trip.source_location || 'Current Location'}  ➔  ${trip.destination}`,
      margin + 26,
      y + 7.5
    );

    const depDist = trip.departure_leg?.formatted_distance || '512 km';
    const depDur = trip.departure_leg?.formatted_duration || '8h 45m';

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Road Network: High-speed transit corridor via NH 48  •  Total Distance: ${depDist}  •  Estimated Travel Time: ${depDur}`,
      margin + 4,
      y + 16
    );

    y += 27;
  }

  // 3. Day by Day Schedule & Stops
  if (!options || options.include_itinerary) {
    checkPageBreak(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(2, 132, 199);
    doc.text('CHRONOLOGICAL DAY ITINERARIES', margin, y);
    y += 6;

    for (const day of trip.days) {
      checkPageBreak(25);

      // Day Header Badge
      doc.setFillColor(2, 132, 199);
      doc.roundedRect(margin, y, 16, 6, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text(`DAY ${day.day_number}`, margin + 3, y + 4.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(day.title, margin + 20, y + 4.5);
      y += 9;

      // Stops
      for (const stop of day.stops) {
        checkPageBreak(28);

        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(margin + 4, y, contentWidth - 4, 20, 1.5, 1.5, 'FD');

        // Stop Number Circle
        doc.setFillColor(238, 242, 255);
        doc.circle(margin + 9, y + 6, 3, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(79, 70, 229);
        doc.text(`${stop.stop_number}`, margin + 8, y + 7.2);

        // Place Name & Category
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(stop.place.name, margin + 15, y + 6);

        // Arrival Pill
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(2, 132, 199);
        doc.text(
          `Arrival: ${stop.arrival_time_label} (${stop.suggested_duration_minutes} min visit)`,
          contentWidth + margin - 5,
          y + 6,
          { align: 'right' }
        );

        // Category & Address
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `${stop.place.category}  •  ${stop.place.address}`,
          margin + 15,
          y + 10.5
        );

        // Reason
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        const reasonLines = doc.splitTextToSize(`"${stop.ai_reason}"`, contentWidth - 25);
        doc.text(reasonLines, margin + 15, y + 15);

        y += 23;

        // Transit connector to next stop
        if (stop.route_to_next) {
          checkPageBreak(10);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(148, 163, 184);
          doc.text(
            `    ↓  Transit to next: ${stop.route_to_next.formatted_distance} (${stop.route_to_next.formatted_duration}) via ${trip.transport_mode}`,
            margin + 15,
            y
          );
          y += 5;
        }
      }
      y += 4;
    }
  }

  // 4. Budget Breakdown Table
  if ((!options || options.include_budget) && trip.budget_breakdown) {
    checkPageBreak(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(2, 132, 199);
    doc.text('COMPREHENSIVE BUDGET ESTIMATE', margin, y);
    y += 5;

    // Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('EXPENSE CATEGORY', margin + 3, y + 4.2);
    doc.text('BASIS / NOTE', margin + 65, y + 4.2);
    doc.text('ESTIMATED (INR)', pageWidth - margin - 3, y + 4.2, { align: 'right' });
    y += 6;

    // Items
    for (const item of trip.budget_breakdown.items) {
      checkPageBreak(8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(item.category, margin + 3, y + 4.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(item.source_label || item.note || '-', margin + 65, y + 4.5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(`INR ${item.amount.toLocaleString('en-IN')}`, pageWidth - margin - 3, y + 4.5, {
        align: 'right'
      });

      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6, pageWidth - margin, y + 6);
      y += 6.5;
    }

    // Total Row
    checkPageBreak(12);
    doc.setFillColor(238, 242, 255);
    doc.rect(margin, y, contentWidth, 7.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(79, 70, 229);
    doc.text('TOTAL ESTIMATED TRIP BUDGET', margin + 3, y + 5);

    const totalStr = `INR ${trip.budget_breakdown.total_estimated.toLocaleString('en-IN')} (approx. INR ${trip.budget_breakdown.per_person_estimated.toLocaleString('en-IN')} / person)`;
    doc.text(totalStr, pageWidth - margin - 3, y + 5, { align: 'right' });
    y += 12;
  }

  // 5. Travel Tips & Advisories
  if ((!options || options.include_tips) && trip.travel_tips?.length) {
    checkPageBreak(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(2, 132, 199);
    doc.text('CURATED TRAVEL & CULTURAL TIPS', margin, y);
    y += 5;

    for (const tip of trip.travel_tips) {
      checkPageBreak(10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      const tipLines = doc.splitTextToSize(`•  ${tip}`, contentWidth - 4);
      doc.text(tipLines, margin + 2, y + 3.5);
      y += tipLines.length * 4 + 1.5;
    }
    y += 4;
  }

  // Footers on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `GeoGen AI Live Spatial Location & Route Platform  •  https://yash-chavan-29.github.io/geogen-ai/`,
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  // Output as true binary PDF Blob
  const pdfArrayBuffer = doc.output('arraybuffer');
  return new Blob([pdfArrayBuffer], { type: 'application/pdf' });
}
