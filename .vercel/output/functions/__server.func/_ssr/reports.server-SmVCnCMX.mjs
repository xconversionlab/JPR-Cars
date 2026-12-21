import { o as __toESM } from "../_runtime.mjs";
import { t as require_excel } from "../_libs/exceljs+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/reports.server-SmVCnCMX.js
var import_excel = /* @__PURE__ */ __toESM(require_excel());
/** Neutralize leading spreadsheet formula characters to prevent formula injection. */
function safeSpreadsheetCell(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	const text = value == null ? "" : String(value);
	if (/^[=+\-@\t\r]/.test(text)) return `'${text}`;
	return text;
}
function safeCsvRow(values) {
	return values.map((value) => {
		const sanitized = safeSpreadsheetCell(value);
		return `"${String(sanitized).replaceAll("\"", "\"\"")}"`;
	}).join(",");
}
var rupees = (paise) => Math.round(paise) / 100;
function styleHeader(row) {
	row.font = {
		name: "Manrope",
		bold: true,
		color: { argb: "FFF6F7F8" },
		size: 10
	};
	row.fill = {
		type: "pattern",
		pattern: "solid",
		fgColor: { argb: "FF090A0C" }
	};
	row.alignment = { vertical: "middle" };
	row.height = 24;
}
async function buildLedgerWorkbook(input) {
	const wb = new import_excel.default.Workbook();
	wb.creator = "JPR Cars";
	wb.created = /* @__PURE__ */ new Date();
	const totalRent = input.bookings.reduce((s, b) => s + b.rent_paise, 0);
	const totalGst = input.bookings.reduce((s, b) => s + b.gst_paise, 0);
	const totalDeposits = input.bookings.reduce((s, b) => s + b.deposit_paise, 0);
	const capturedPayments = input.payments.filter((p) => p.status === "captured").reduce((s, p) => s + p.amount_paise, 0);
	const totalRefunds = input.refunds.filter((r) => r.status !== "rejected").reduce((s, r) => s + r.amount_paise, 0);
	const summary = wb.addWorksheet("Summary");
	summary.columns = [{
		header: "Metric",
		key: "metric",
		width: 34
	}, {
		header: "Value",
		key: "value",
		width: 28
	}];
	styleHeader(summary.getRow(1));
	const summaryRows = [
		["Report Window From (UTC)", input.from],
		["Report Window To (UTC)", input.to],
		["Total Bookings", input.bookings.length],
		["Total Fare Value (INR)", rupees(totalRent)],
		["Total GST Included (INR)", rupees(totalGst)],
		["Deposits Recorded (INR)", rupees(totalDeposits)],
		["Captured Payments (INR)", rupees(capturedPayments)],
		["Refunds Issued / Pending (INR)", rupees(totalRefunds)],
		["Active Fleet Vehicles", input.fleet.filter((v) => v.status === "active").length]
	];
	for (const [metric, value] of summaryRows) summary.addRow({
		metric: safeSpreadsheetCell(metric),
		value: safeSpreadsheetCell(value)
	});
	const bookingsSheet = wb.addWorksheet("Bookings");
	bookingsSheet.columns = [
		{
			header: "Booking ID",
			key: "code",
			width: 18
		},
		{
			header: "Status",
			key: "status",
			width: 18
		},
		{
			header: "Source",
			key: "source",
			width: 12
		},
		{
			header: "Customer",
			key: "customer",
			width: 22
		},
		{
			header: "Model",
			key: "model",
			width: 22
		},
		{
			header: "Registration",
			key: "reg",
			width: 15
		},
		{
			header: "City",
			key: "city",
			width: 14
		},
		{
			header: "Pickup (UTC)",
			key: "pickup",
			width: 24
		},
		{
			header: "Return (UTC)",
			key: "ret",
			width: 24
		},
		{
			header: "Fare Incl. GST (INR)",
			key: "rent",
			width: 18
		},
		{
			header: "GST (INR)",
			key: "gst",
			width: 14
		},
		{
			header: "Deposit (INR)",
			key: "deposit",
			width: 15
		}
	];
	styleHeader(bookingsSheet.getRow(1));
	for (const b of input.bookings) bookingsSheet.addRow({
		code: safeSpreadsheetCell(b.public_code),
		status: safeSpreadsheetCell(b.status),
		source: safeSpreadsheetCell(b.source),
		customer: safeSpreadsheetCell(b.customer_name),
		model: safeSpreadsheetCell(b.model_name),
		reg: safeSpreadsheetCell(b.registration ?? ""),
		city: safeSpreadsheetCell(b.city),
		pickup: safeSpreadsheetCell(b.pickup_at),
		ret: safeSpreadsheetCell(b.return_at),
		rent: rupees(b.rent_paise),
		gst: rupees(b.gst_paise),
		deposit: rupees(b.deposit_paise)
	});
	const ledgerSheet = wb.addWorksheet("Payments & Refunds");
	ledgerSheet.columns = [
		{
			header: "Type",
			key: "entryType",
			width: 12
		},
		{
			header: "Booking ID",
			key: "code",
			width: 18
		},
		{
			header: "Category / Reason",
			key: "kind",
			width: 24
		},
		{
			header: "Status",
			key: "status",
			width: 20
		},
		{
			header: "Gateway / Reference",
			key: "ref",
			width: 28
		},
		{
			header: "Amount (INR)",
			key: "amount",
			width: 16
		},
		{
			header: "Recorded (UTC)",
			key: "at",
			width: 24
		}
	];
	styleHeader(ledgerSheet.getRow(1));
	for (const p of input.payments) ledgerSheet.addRow({
		entryType: "Payment",
		code: safeSpreadsheetCell(p.public_code),
		kind: safeSpreadsheetCell(p.kind),
		status: safeSpreadsheetCell(p.status),
		ref: safeSpreadsheetCell([p.gateway, p.reference].filter(Boolean).join(" / ")),
		amount: rupees(p.amount_paise),
		at: safeSpreadsheetCell(p.created_at)
	});
	for (const r of input.refunds) ledgerSheet.addRow({
		entryType: "Refund",
		code: safeSpreadsheetCell(r.public_code),
		kind: safeSpreadsheetCell(r.reason),
		status: safeSpreadsheetCell(r.status),
		ref: "",
		amount: -rupees(r.amount_paise),
		at: safeSpreadsheetCell(r.created_at)
	});
	const fleetSheet = wb.addWorksheet("Fleet Utilisation");
	fleetSheet.columns = [
		{
			header: "Registration",
			key: "reg",
			width: 16
		},
		{
			header: "Model",
			key: "model",
			width: 22
		},
		{
			header: "Hub / City",
			key: "city",
			width: 16
		},
		{
			header: "Status",
			key: "status",
			width: 14
		},
		{
			header: "Odometer (km)",
			key: "odo",
			width: 15
		},
		{
			header: "Insurance Expires",
			key: "ins",
			width: 18
		},
		{
			header: "PUC Expires",
			key: "puc",
			width: 18
		},
		{
			header: "Trips in Window",
			key: "trips",
			width: 16
		}
	];
	styleHeader(fleetSheet.getRow(1));
	for (const v of input.fleet) fleetSheet.addRow({
		reg: safeSpreadsheetCell(v.registration),
		model: safeSpreadsheetCell(v.model_name),
		city: safeSpreadsheetCell(v.city),
		status: safeSpreadsheetCell(v.status),
		odo: v.odometer_km,
		ins: safeSpreadsheetCell(v.insurance_expires ?? ""),
		puc: safeSpreadsheetCell(v.puc_expires ?? ""),
		trips: v.trips_in_range
	});
	const buffer = await wb.xlsx.writeBuffer();
	return {
		xlsxBase64: Buffer.from(buffer).toString("base64"),
		csv: [safeCsvRow([
			"booking_code",
			"status",
			"source",
			"customer",
			"model",
			"registration",
			"city",
			"pickup_utc",
			"return_utc",
			"rent_inr",
			"gst_inr",
			"deposit_inr"
		]), ...input.bookings.map((b) => safeCsvRow([
			b.public_code,
			b.status,
			b.source,
			b.customer_name,
			b.model_name,
			b.registration ?? "",
			b.city,
			b.pickup_at,
			b.return_at,
			rupees(b.rent_paise),
			rupees(b.gst_paise),
			rupees(b.deposit_paise)
		]))].join("\n")
	};
}
export { buildLedgerWorkbook };
