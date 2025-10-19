import nodemailer from "nodemailer";
import mjml2html from "mjml";
import Handlebars from "handlebars";
import path from "path";
import fs from "fs";

export const EmailProcessor = async (JobData) => {
  const variables = JobData.variables;
  const { to, subject, template } = JobData;
  await sendEmails(to, subject, template, variables);
};

export const sendEmails = async (to, subject, template, variables) => {

try{
  let transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const htmlBody = render(template, variables);
  let mailOptions = {
    from: `Advergic <${process.env.EMAIL_SENDER || process.env.EMAIL_USER}>`,
    to: to,
    subject: subject,
    html: htmlBody,
  };

  return transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error);
    } else {
      console.log("Email sent: " + info.response);
    }
  });
} catch(error){
    console.log("Error sending emails ",error)
}
};

const render = (templateName, variables) => {
  const basePath = path.join(process.cwd(), "email", "templates");

  const base = fs.readFileSync(path.join(basePath, "base.mjml"), "utf-8");
  const partial = fs.readFileSync(
    path.join(basePath, "partials", `${templateName}.mjml`),
    "utf-8"
  );

  const partialCompiled = Handlebars.compile(partial);
  const body = partialCompiled(variables);

  const baseCompiled = Handlebars.compile(base);
  const finalMjml = baseCompiled({
    ...variables,
    body,
    year: new Date().getFullYear(),
    appUrl: process.env.FRONTEND_URL,
  });

  const { html, errors } = mjml2html(finalMjml, { minify: true });
  if (errors.length) console.warn("MJML compile errors:", errors);
  return html;
};
