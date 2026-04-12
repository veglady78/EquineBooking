import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Hr,
} from "@react-email/components";

interface PaymentReceiptProps {
  memberName: string;
  bookingRef: string;
  lessonName: string;
  lessonDate: string;
  amountPaid: string;
  paymentMethod: string;
}

export function PaymentReceipt({
  memberName = "Rider",
  bookingRef = "SMS-ABCDE1",
  lessonName = "Group Lesson",
  lessonDate = "Monday, 1 January",
  amountPaid = "£35.00",
  paymentMethod = "Card",
}: PaymentReceiptProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#f5f5f4", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ maxWidth: "520px", margin: "40px auto", backgroundColor: "#ffffff", borderRadius: "12px", overflow: "hidden" }}>
          <Section style={{ backgroundColor: "#065f46", padding: "24px 40px", textAlign: "center" }}>
            <Heading style={{ color: "#ffffff", margin: 0, fontSize: "18px" }}>
              Payment Receipt
            </Heading>
            <Text style={{ color: "#a7f3d0", margin: "4px 0 0", fontSize: "13px" }}>
              Sherrifs Mountain Stables
            </Text>
          </Section>
          <Section style={{ padding: "32px 40px" }}>
            <Text style={{ color: "#1c1917", fontSize: "15px" }}>Hi {memberName},</Text>
            <Text style={{ color: "#57534e", fontSize: "14px" }}>
              Thank you for your payment. Here is your receipt.
            </Text>
            <Hr style={{ borderColor: "#e7e5e4", margin: "20px 0" }} />
            <table style={{ width: "100%" }}>
              <tbody>
                {[
                  ["Booking Ref", bookingRef],
                  ["Lesson", lessonName],
                  ["Date", lessonDate],
                  ["Payment Method", paymentMethod],
                  ["Amount Paid", amountPaid],
                ].map(([label, value]) => (
                  <tr key={label}>
                    <td style={{ padding: "6px 0", color: "#6b7280", fontSize: "13px" }}>{label}</td>
                    <td style={{ padding: "6px 0", color: "#1c1917", fontSize: "14px", fontWeight: label === "Amount Paid" ? "bold" : "normal", textAlign: "right" }}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Hr style={{ borderColor: "#e7e5e4", margin: "20px 0" }} />
            <Text style={{ color: "#a8a29e", fontSize: "12px" }}>
              This is your official receipt. Please retain for your records.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default PaymentReceipt;
