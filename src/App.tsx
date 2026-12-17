import styles from "./app.module.css"
import { useEffect, useState } from "react"
import { WORDS, Challenge } from "./utils/words"
import { Header } from "./components/Header"
import { Tip } from "./components/Tip"
import { Letter } from "./components/Letter"
import { Input } from "./components/Input"
import { Button } from "./components/Button"
import { LettersUsed, LetterUsedProps } from "./components/LettersUsed"

export default function App(){
  const [score, setScore] = useState(0)
  const [letter, setLetter] = useState("")
  const [letterUsed, setLetterUsed] = useState<LetterUsedProps[]>([])
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [shake, setShake] = useState(false)

  function restarGame(){
    const confirmed = window.confirm("Você tem certeza que deseja reiniciar?")

    if(confirmed){
      startGame()
    }
  }

  function startGame(){
    const index = Math.floor(Math.random() * WORDS.length)
    const randomWord = WORDS[index]

    setChallenge(randomWord)

    setScore(0)
    setLetter("")
    setLetterUsed([])
  }

  function handleConfirm(){
    if(!challenge){
      return
    }

    if(!letter.trim()){
      return alert("Digite uma letra!")
    }

    const value = letter.toUpperCase()
    const exists = letterUsed.find((used) => used.value.toUpperCase() === value)

    if(exists){
      setLetter("")
      return alert("Letra já digitada, digite outra")
    }

    const hits = challenge.word.toUpperCase().split("").filter((char) => char === value).length

    const correct = hits > 0
    const currentScore = score + hits

    setLetterUsed((prevState) => [...prevState, {value, correct}])
    setScore(currentScore)
    setLetter("")

    if(!correct){
      setShake(true)
      setTimeout(() => setShake(false), 300)
    }
  }

  function endGame(message: string){
    alert(message)
    startGame()
  }

  useEffect(() => {
    startGame()
  }, [])

  useEffect(() => {
    if(!challenge){
    return
    }

    setTimeout(() => {
      if(score === challenge.word.length){
        return endGame("Parabéns, você acertou a palavra!")
      }

      const attempts = challenge.word.length + 5

      if(letterUsed.length === attempts){
        return endGame("Fim de Jogo! Você atingiu o limite de tentativas!")
      }
    }, 200)

  }, [score, letterUsed.length])

  if(!challenge){
    return
  }

  return <div className={styles.container}>
    <main>
      <Header current={letterUsed.length} max={challenge.word.length + 5} onRestart={restarGame}/>
      
      <Tip tip={challenge.tip}/>

      <div className={`${styles.word} ${shake && styles.shake}`}>
        {
          challenge.word.split("").map((letter, index) => { 
            const usedLetter = letterUsed.find(
              (used) => used.value.toUpperCase() === letter.toUpperCase()
            )
            
            return <Letter key={index} value={usedLetter?.value} color={usedLetter?.correct ? "correct" : "default"}/>
          })
        }
      </div>

      <h4>Palpite</h4>

      <div className={styles.guess}>
        <Input autoFocus maxLength={1} placeholder="?" value={letter} onChange={(e) => setLetter(e.target.value)} onKeyDown={(e) => {
          if(e.key === "Enter"){
            handleConfirm()
          }
        }}/>
        <Button title="Confirmar" onClick={handleConfirm}/>
      </div>

      <LettersUsed data={letterUsed}/>
      
    </main>
  </div>
}