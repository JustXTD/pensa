s = open('film.html', encoding='utf8').read()
for a, b in (
    ("top:262px}.tall .amt{top:480px;", "top:352px;font-size:160px}.tall .amt{top:625px;"),
    (".sum{position:absolute;left:0;right:0;top:470px", ".sum{position:absolute;left:0;right:0;top:522px"),
    (".tall .sum{top:745px", ".tall .sum{top:885px"),
    (".mid h2{left:90px;right:90px;width:auto;top:92px;", ".mid h2{font-size:122px;left:90px;right:90px;width:auto;top:84px;"),
    ("max-width:20em}", "max-width:20em;text-wrap:balance}"),
    (".tall .note{bottom:200px;right:0;left:0;text-align:center}", ".tall .note{bottom:auto;top:128px;left:80px;right:auto;font-size:30px}"),
):
    if b not in s:
        assert a in s, a
        s = s.replace(a, b)
open('film.html', 'w', encoding='utf8').write(s)
s = open('film.js', encoding='utf8').read()
for a, b in ((".join(' '); });\n$$('.bg')", ".join(' ').replace('?</i></span>', '?</i></span><br>'); });\n$$('.bg')"), ):
    if b not in s:
        assert a in s, a
        s = s.replace(a, b)
open('film.js', 'w', encoding='utf8').write(s)
