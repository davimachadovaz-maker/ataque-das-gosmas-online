// Tira os itens com .dead do array, no lugar, sem manter a ordem.
export function removeDead(a){let n=0;for(let i=a.length-1;i>=0;i--)if(a[i].dead){a[i]=a[a.length-1];a.length--;n++}return n}
