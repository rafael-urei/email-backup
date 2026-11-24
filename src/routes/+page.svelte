<script lang="ts">
  import Button from "#lib/components/button/button.svelte";
  import Input from "#lib/components/input/input.svelte";
  import { fly } from "svelte/transition";
  import Select from "#lib/components/select/select.svelte";
  import type { ServerConfig } from "#lib/services/server.ts";
  import { loading } from "./loading.svelte";

  type Steps = "welcome" | "auth" | "preview";

  let currentStep: Steps = $state("auth");
  let formData: ServerConfig = $state({
    email: "",
    appPassword: "",
    host: "pop.gmail.com",
    port: 995,
    protocol: "POP3",
    secure: true,
    deleteFromServer: false,
    limit: 50
  });

  function changeStep(step: Steps) {
    currentStep = step;
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    loading.value = true;

    try {
      const response = await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        console.log("Downloaded:", data.emails);
        emailList = data.emails;
        changeStep("preview");
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      alert("Error");
    } finally {
      loading.value = false;
    }
  }
</script>

<div class="flex min-h-screen items-center justify-center">
  {#key currentStep}
    <div
      transition:fly={{ y: -10 }}
      class="max-w-max space-y-3 rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl shadow-neutral-200"
    >
      {#if currentStep === "welcome"}
        <h2>Hello! Welcome to email-backup! Can we start?</h2>
        <div class="text-center">
          <Button onclick={() => changeStep("auth")}>Yes</Button>
        </div>
      {:else if currentStep === "auth"}
        <form onsubmit={handleSubmit} class="flex w-sm flex-col gap-6">
          <h2>Setup</h2>
          <fieldset class="flex flex-col">
            <label for="email"> E-mail </label>
            <Input
              id="email"
              type="email"
              placeholder="e.g janeappleseed@mail.com"
              bind:value={formData.email}
            ></Input>
          </fieldset>
          <fieldset class="flex flex-col">
            <label for="appPassword"> Password </label>
            <Input id="appPassword" type="password" bind:value={formData.appPassword}></Input>
          </fieldset>
          <div class="grid grid-cols-2 gap-2">
            <fieldset class="flex flex-col">
              <label for="host"> Host </label>
              <Input
                id="host"
                type="text"
                placeholder="e.g pop.gmail.com"
                bind:value={formData.host}
              ></Input>
            </fieldset>
            <fieldset class="flex flex-col">
              <label for="port"> Port </label>
              <Input id="port" type="number" defaultValue={995} bind:value={formData.port}></Input>
            </fieldset>
          </div>
          <fieldset class="flex flex-col">
            <label for="protocol"> Protocol Select </label>
            <Select
              items={[
                { name: "POP3", value: "POP3" },
                { name: "IMAP4", value: "IMAP4" }
              ]}
              bind:value={formData.protocol}
            ></Select>
          </fieldset>
          <div class="space-y-2">
            <fieldset class="flex items-center gap-x-2">
              <Input id="secure" type="checkbox"></Input>
              <label for="secure"> Use secure connection (SSL/TLS) </label>
            </fieldset>
            <fieldset class="flex items-center gap-x-2">
              <Input id="deleteFromServer" type="checkbox" bind:checked={formData.deleteFromServer}
              ></Input>
              <label for="deleteFromServer"> Delete from server after download? </label>
            </fieldset>
          </div>
          <fieldset class="flex flex-col">
            <label for="limit"> Limit of e-mails </label>
            <Input id="limit" type="number" defaultValue={50} bind:value={formData.limit}></Input>
          </fieldset>
          <Button class="max-w-max self-center" disabled={!loading.value}>Connect</Button>

          {JSON.stringify(formData, null, " ")}
        </form>
      {:else if currentStep === "preview"}
        Tabela
      {/if}
    </div>
  {/key}
</div>
