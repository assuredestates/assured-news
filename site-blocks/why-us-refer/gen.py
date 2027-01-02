# Builds block.js: takes the tested form script from the top-ideas block and fills in template.js.
import sys
ti = open(sys.argv[1]).read()
a = ti.index("const TI_SCRIPT = `") ; b = ti.index("`;", a) + 2
s = ti[a:b].replace("TI_SCRIPT", "RF_SCRIPT").replace("TI_SK", "RF_SK")
s = s.replace("data-ti-form", "data-rf-form").replace("__ti=", "__rf=").replace("f.__ti)", "f.__rf)")
x = s.index('if(kind==="early")') ; y = s.index('fd.append("website"', x)
s = s[:x] + '''fd.append("form","seller");fd.append("address",v("address"));fd.append("postcode",v("postcode").toUpperCase());fd.append("type","House");
fd.append("notes","REFERRED BY A FRIEND. | Recommended by: "+v("by")+" | M&S gift cards are due to both when this sale completes. | Sent from "+location.pathname);
msg="We have noted who recommended you. We will call you within one working day to arrange your valuation.";ev="Referral enquiry";
''' + s[y:]
s = s.replace(".ti-", ".rf-").replace('"ti-', '"rf-')
open("block.js", "w").write(open("template.js").read().replace("/*RF_SCRIPT*/", s))
